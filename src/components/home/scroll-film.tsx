"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { logoPath } from "@/components/logo";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { FILM_STOPS, SCROLL_FRAMES, filmStill, scrollFrame } from "@/lib/film";

type ScrollFilmProps = {
  text: Dictionary["home"]["film"];
  explore: { href: string; label: string };
  story: { href: string; label: string };
};

const LAST_STAGE = FILM_STOPS.length - 1;
const FILM_END = FILM_STOPS[LAST_STAGE];
// Where each stage starts, as a share of the scroll (0 to 1).
const STAGE_STARTS = FILM_STOPS.slice(0, -1).map((stop) => stop / FILM_END);
// The last part of the scroll holds the finished logo while the headline rises in.
const FILM_SHARE = 0.9;
// How far the shown frame moves toward the scroll position on each screen refresh. The page scroll
// is already smoothed (Lenis on desktop, the phone's own on touch), so this only takes the edge off.
const EASE = 0.35;
// Downloads at a time. Each frame request on GitHub Pages takes about a third of a second to start,
// so many run side by side (one HTTP/2 connection carries them all).
const LANES = 16;

// Every 16th frame loads first, so the whole film can be scrubbed at once at low detail; then the
// rest load from the start, staying ahead of a visitor who scrolls forward.
function loadOrder(count: number): number[] {
  const rough = Array.from({ length: Math.ceil(count / 16) }, (_, index) => index * 16);
  const rest = Array.from({ length: count }, (_, index) => index).filter((index) => index % 16 !== 0);
  return [...rough, ...rest];
}

function stageAt(progress: number): number {
  const filmProgress = Math.min(progress / FILM_SHARE, 1);
  let stage = 0;
  STAGE_STARTS.forEach((start, index) => {
    if (filmProgress >= start) stage = index;
  });
  return stage;
}

// Kostya's film, moved by the scroll: the picture stays on screen while the page scrolls through a
// tall section, and the scroll position chooses the frame, forward and back. Frames are drawn on a
// canvas because a video cannot jump to any frame quickly, least of all backwards.
export function ScrollFilm({ text, explore, story }: ScrollFilmProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);
  const [portrait, setPortrait] = useState<boolean | null>(null);

  // Upright screens use Kostya's 9:16 film; turning a tablet switches the frames.
  useEffect(() => {
    const query = window.matchMedia("(orientation: portrait)");
    const update = () => setPortrait(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (portrait === null || !section || !canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const count = portrait ? SCROLL_FRAMES.upright : SCROLL_FRAMES.wide;
    const frames: (HTMLImageElement | undefined)[] = new Array(count);
    let cancelled = false;
    let shown = 0;
    // What is on the canvas now, so an unchanged picture is not drawn again.
    let drawn = "";
    let running = false;
    let raf = 0;
    let lastStage = -1;
    let lastDone = false;

    const fit = () => {
      // Two device pixels per CSS pixel at most: sharper gains nothing on these frame sizes.
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      drawn = "";
    };

    // The nearest frame that has arrived, so scrubbing never shows a blank canvas.
    const nearest = (index: number) => {
      for (let distance = 0; distance < count; distance += 1) {
        const before = frames[index - distance];
        if (before) return before;
        const after = frames[index + distance];
        if (after) return after;
      }
      return undefined;
    };

    // Covers the canvas, cropping the sides or top like object-fit: cover.
    const paint = (image: HTMLImageElement, opacity: number) => {
      const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.globalAlpha = opacity;
      context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      context.globalAlpha = 1;
    };

    // The film has 8 frames a second, so between two frames the next one fades in over the last:
    // scrolling slowly then flows instead of stepping from frame to frame.
    const draw = (position: number) => {
      const lower = Math.floor(position);
      const mix = Math.round((position - lower) * 16) / 16;
      const from = frames[lower];
      const to = frames[lower + 1];
      if (from && to && mix > 0) {
        const key = `${lower}+${mix}`;
        if (key === drawn) return;
        paint(from, 1);
        paint(to, mix);
        drawn = key;
        return;
      }
      const image = nearest(Math.round(position));
      if (!image || image.src === drawn) return;
      paint(image, 1);
      drawn = image.src;
    };

    const progressNow = () => {
      const travel = section.offsetHeight - window.innerHeight;
      if (travel <= 0) return 0;
      return Math.min(Math.max(-section.getBoundingClientRect().top / travel, 0), 1);
    };

    const tick = () => {
      const progress = progressNow();
      const target = Math.min(progress / FILM_SHARE, 1) * (count - 1);
      shown += (target - shown) * EASE;
      if (Math.abs(target - shown) < 0.01) shown = target;
      draw(shown);

      // The bars and the hint move every frame, so they are set directly instead of through React.
      const filmProgress = shown / (count - 1);
      barRefs.current.forEach((bar, index) => {
        if (!bar) return;
        const start = STAGE_STARTS[index];
        const end = STAGE_STARTS[index + 1] ?? 1;
        const fill = Math.min(Math.max((filmProgress - start) / (end - start), 0), 1);
        bar.style.transform = `scaleX(${fill})`;
      });
      if (hintRef.current) hintRef.current.style.opacity = progress > 0.02 ? "0" : "";

      const nextStage = stageAt(progress);
      if (nextStage !== lastStage) {
        lastStage = nextStage;
        setStage(nextStage);
      }
      const nextDone = progress >= FILM_SHARE - 0.02;
      if (nextDone !== lastDone) {
        lastDone = nextDone;
        setDone(nextDone);
      }

      raf = running ? requestAnimationFrame(tick) : 0;
    };

    // Only runs while the section is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !raf) raf = requestAnimationFrame(tick);
    });

    const resize = new ResizeObserver(() => {
      fit();
      draw(shown);
    });

    // Downloads in the coarse-to-fine order. The next download starts as soon as a file arrives;
    // decoding happens beside it, so a lane never waits on the decoder.
    const queue = loadOrder(count);
    const next = (): void => {
      const index = queue.shift();
      if (index === undefined || cancelled) return;
      const image = new Image();
      // After the rough first pass, frames give way to the pictures further down the page.
      if (index % 16 !== 0) image.fetchPriority = "low";
      image.onload = () => {
        next();
        image
          .decode()
          .then(() => {
            if (cancelled) return;
            frames[index] = image;
            // A frame on or next to the one on screen arrived: draw again with it.
            if (Math.abs(index - shown) < 2 || nearest(Math.round(shown)) === image) {
              drawn = "";
              draw(shown);
            }
          })
          // A frame that fails is skipped; its neighbours stand in for it.
          .catch(() => undefined);
      };
      image.onerror = () => next();
      image.src = scrollFrame(index, portrait);
    };

    fit();
    shown = Math.min(progressNow() / FILM_SHARE, 1) * (count - 1);
    resize.observe(canvas);
    observer.observe(section);
    for (let lane = 0; lane < LANES; lane += 1) next();

    return () => {
      cancelled = true;
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
    };
  }, [portrait]);

  return (
    <section
      ref={sectionRef}
      aria-label={text.label}
      data-film
      className="relative h-[460svh] bg-night text-cream lg:h-[520svh] motion-reduce:h-svh!"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* The first frame comes with the page, so the screen is never blank while frames load.
            Visitors who asked for less motion get the finished logo and no scrolling film. */}
        <picture>
          <source media="(prefers-reduced-motion: reduce) and (orientation: portrait)" srcSet={filmStill(LAST_STAGE, true)} />
          <source media="(prefers-reduced-motion: reduce)" srcSet={filmStill(LAST_STAGE, false)} />
          <source media="(orientation: portrait)" srcSet={scrollFrame(0, true)} />
          <img src={scrollFrame(0, false)} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </picture>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full motion-reduce:hidden" />

        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_14_19/0.6)_0,transparent_22%,transparent_52%,rgb(12_14_19/0.9)_100%)]" aria-hidden="true" />
        <div className="absolute inset-0 max-lg:hidden bg-[linear-gradient(90deg,rgb(12_14_19/0.55)_0,transparent_42%)] rtl:bg-[linear-gradient(270deg,rgb(12_14_19/0.55)_0,transparent_42%)]" aria-hidden="true" />

        {/* The stage on screen: its number, name and line. A new key replays the rise. */}
        <div
          aria-hidden={done}
          className={`wide absolute inset-x-0 bottom-34 transition-opacity duration-500 lg:bottom-32 motion-reduce:hidden ${done ? "opacity-0" : "opacity-100"}`}
        >
          <div key={stage} className="film-stage max-w-xl">
            <p className="label text-gold">
              <bdi dir="ltr">{String(stage + 1).padStart(2, "0")} / {String(STAGE_STARTS.length).padStart(2, "0")}</bdi>
            </p>
            <p className="title-1 mt-4">{text.stages[stage].name}</p>
            <p className="mt-3 max-w-md text-cream/80">{text.stages[stage].line}</p>
          </div>
        </div>

        {/* Extra shade under the headline: on phones it sits over the bright glass of the logo. */}
        <div
          className={`absolute inset-0 bg-[linear-gradient(0deg,rgb(12_14_19/0.92)_0,rgb(12_14_19/0.6)_40%,transparent_70%)] transition-opacity duration-700 lg:hidden motion-reduce:opacity-100 ${done ? "opacity-100" : "opacity-0"}`}
          aria-hidden="true"
        />

        {/* The end of the film: the headline and the way in. */}
        <div
          className={`wide absolute inset-x-0 bottom-34 transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.2,0.7,0.1,1)] lg:bottom-32 motion-reduce:translate-y-0 motion-reduce:opacity-100 ${done ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"}`}
        >
          <p className="eyebrow text-gold">{text.brand}</p>
          <h1 className="title-1 mt-5 max-w-xl">
            <span className="block">{text.titleStart}</span>{" "}
            <span className="block">{text.titleEnd}</span>
          </h1>
          <p className="mt-4 max-w-md text-cream/80">{text.lead}</p>
          <div className="mt-7 flex gap-3">
            <Link href={explore.href} tabIndex={done ? undefined : -1} className="button-gold max-sm:flex-1">{explore.label}</Link>
            <Link href={story.href} tabIndex={done ? undefined : -1} className="button-ghost max-sm:hidden">{story.label}</Link>
          </div>
        </div>

        {/* One bar per stage along the bottom, filling as the visitor scrolls. On phones it sits above
            the Call and Book a visit bar. */}
        <ol className="wide absolute inset-x-0 bottom-24 grid grid-cols-5 gap-2 lg:bottom-12 lg:gap-4 motion-reduce:hidden" aria-hidden="true">
          {text.stages.map((item, index) => (
            <li key={item.name} className="label min-w-0">
              <span className="block h-0.5 overflow-hidden bg-cream/20">
                <span
                  ref={(element) => {
                    barRefs.current[index] = element;
                  }}
                  className="block h-full origin-left bg-gold [transform:scaleX(0)] rtl:origin-right"
                />
              </span>
              <span className={`mt-3 block truncate transition-colors duration-300 max-sm:hidden ${index === stage && !done ? "text-gold" : "text-cream/55"}`}>{item.name}</span>
            </li>
          ))}
        </ol>

        <p ref={hintRef} className="label absolute end-[var(--gutter)] top-28 flex items-center gap-3 text-cream/80 transition-opacity duration-500 motion-reduce:hidden" aria-hidden="true">
          {text.scroll}
          <span className="scroll-hint block h-10 w-px bg-gold" />
        </p>

        {/* The same logo opening as the homepage, before the first frame. */}
        <div className="logo-reveal pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-night text-gold" aria-hidden="true">
          <svg viewBox="117 53 126 194" className="h-28 w-auto lg:h-36">
            <path d={logoPath} pathLength={1} fillRule="evenodd" />
          </svg>
          <span className="logo-reveal-name mt-6 flex flex-col items-center leading-none text-cream" dir="ltr">
            <span className="text-2xl font-semibold">Kaakour</span>
            <span className="mt-1.5 text-[0.625rem] tracking-[0.34em]">DEVELOPMENT</span>
          </span>
        </div>
      </div>
    </section>
  );
}
