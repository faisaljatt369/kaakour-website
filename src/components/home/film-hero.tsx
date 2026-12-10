"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { logoPath } from "@/components/logo";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { FILM_STOPS, filmStill, filmVideo } from "@/lib/film";

type FilmHeroProps = {
  text: Dictionary["home"]["film"];
  place: string;
  explore: { href: string; label: string };
  story: { href: string; label: string };
};

const LAST = FILM_STOPS.length - 1;
const FILM_END = FILM_STOPS[LAST];
// Kostya's film opens on about two seconds of black; each repeat starts where the blueprint shows.
const LOOP_FROM = { wide: 1.9, upright: 1.4 };
// Seconds before the end when the picture fades to night, so the repeat is a soft cut.
const FADE = 0.7;

// The stage of the film at a point in time; the phone film runs a little longer, so time is taken
// as a share of the whole film.
function stageAt(time: number, duration: number): number {
  const seconds = duration > 0 ? (time / duration) * FILM_END : time;
  let stage = 0;
  FILM_STOPS.slice(0, -1).forEach((start, index) => {
    if (seconds >= start) stage = index;
  });
  return stage;
}

// Splits a line into words that each rise from behind a mask, one after another. `from` carries the
// count on from the line before, so the second line follows the first.
function Words({ line, from }: { line: string; from: number }) {
  return line.split(" ").map((word, index) => (
    <span key={`${word}-${index}`}>
      {index > 0 ? " " : null}
      <span className="hero-word">
        <span style={{ "--word": from + index } as CSSProperties}>{word}</span>
      </span>
    </span>
  ));
}

// The film repeats for as long as the hero is on screen, with a short fade through night between
// the finished logo and the blueprint. While the visitor is further down the page it is unloaded, so the
// rest of the site stays smooth, phones save battery and data, and it carries on when they scroll back.
export function FilmHero({ text, place, explore, story }: FilmHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    // Visitors who asked for less motion see the finished picture.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Set here and not in the markup, so a phone never downloads the desktop film. Upright screens get
    // Kostya's 9:16 version, which keeps the whole building in frame.
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    const loopFrom = portrait ? LOOP_FROM.upright : LOOP_FROM.wide;
    const src = filmVideo(portrait);
    video.src = src;

    let onScreen = true;
    let resumeAt = 0;
    // Low-power mode can refuse to play; the first picture stays.
    const play = () => void video.play().catch(() => undefined);
    play();

    // Pausing alone keeps the download going, which on a phone slows the videos further down the page by
    // several seconds. So off screen the film is unloaded, and on the way back it picks up where it was;
    // it stays hidden until it plays again, so the first picture underneath does not flash in between.
    const unload = () => {
      resumeAt = video.currentTime;
      video.pause();
      video.style.opacity = "0";
      video.removeAttribute("src");
      video.load();
    };
    const reload = () => {
      if (video.getAttribute("src")) return play();
      video.src = src;
      video.currentTime = resumeAt;
      play();
    };
    const onPlaying = () => {
      video.style.opacity = "";
    };
    video.addEventListener("playing", onPlaying);

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) reload();
      else unload();
    });
    observer.observe(section);

    const onTime = () => {
      if (video.duration && video.currentTime > video.duration - FADE) setFading(true);
    };
    const onEnded = () => {
      video.currentTime = loopFrom;
      setFading(false);
      if (onScreen) play();
    };
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("ended", onEnded);

    return () => {
      observer.disconnect();
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("playing", onPlaying);
      // Frees the decoder.
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, []);

  const firstLine = text.titleStart.split(" ").length;

  return (
    <section ref={sectionRef} aria-label={text.label} className="relative h-[calc(100svh-4.5rem)] min-h-130 w-full overflow-hidden bg-night text-cream lg:h-svh">
      {/* The film moves in slowly over its first seconds, like a camera settling. */}
      <div className="hero-push absolute inset-0">
        {/* The first frame comes with the page, so the film area is never blank. */}
        <picture>
          <source media="(prefers-reduced-motion: reduce) and (orientation: portrait)" srcSet={filmStill(LAST, true)} />
          <source media="(prefers-reduced-motion: reduce)" srcSet={filmStill(LAST, false)} />
          <source media="(orientation: portrait)" srcSet={filmStill(0, true)} />
          <img src={filmStill(0, false)} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </picture>
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onTimeUpdate={(event) => {
            // An unloaded film reports 0; keep the stage it was on.
            if (!event.currentTarget.getAttribute("src")) return;
            const next = stageAt(event.currentTarget.currentTime, event.currentTarget.duration);
            setStage((current) => (current === next ? current : next));
          }}
          className="absolute inset-0 size-full object-cover"
        />
        {/* Night fades in over the last moment of the film and out again as it starts over. */}
        <div
          className={`absolute inset-0 bg-night transition-opacity ${fading ? "opacity-100 duration-700" : "opacity-0 duration-1000"}`}
          aria-hidden="true"
        />
      </div>
      {/* Dark at the top for the menu and at the bottom for the text; the building stays clear. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_14_19/0.62)_0,transparent_22%,transparent_50%,rgb(12_14_19/0.92)_100%)]" aria-hidden="true" />
      {/* On wide screens the text sits on the left, so that side is shaded too. */}
      <div className="absolute inset-0 max-lg:hidden bg-[linear-gradient(90deg,rgb(12_14_19/0.6)_0,transparent_45%)] rtl:bg-[linear-gradient(270deg,rgb(12_14_19/0.6)_0,transparent_45%)]" aria-hidden="true" />

      {/* Cinema bars: after the logo, the picture opens from a wide letterbox to the full screen. */}
      <div className="cinema-bar top-0 origin-top" aria-hidden="true" />
      <div className="cinema-bar bottom-0 origin-bottom" aria-hidden="true" />

      {/* A line of text up the edge of the screen on wide screens. */}
      <p className="hero-edge label absolute start-3 top-1/2 flex -translate-y-1/2 items-center gap-4 text-cream/60 [writing-mode:vertical-rl] max-lg:hidden ltr:rotate-180" aria-hidden="true">
        <span className="h-10 w-px bg-gold/60" />
        {text.edge}
        <span className="h-10 w-px bg-gold/60" />
      </p>

      <div className="hero-in wide absolute inset-x-0 bottom-14 pb-10 lg:bottom-19 lg:pb-16">
        <p className="eyebrow text-gold">{text.brand}</p>
        <h1 className="title-1 mt-5 max-w-xl">
          <span className="block"><Words line={text.titleStart} from={0} /></span>{" "}
          <span className="block"><Words line={text.titleEnd} from={firstLine} /></span>
        </h1>
        <p className="mt-4 max-w-md text-cream/80">{text.lead}</p>
        <div className="mt-7 flex gap-3">
          <Link href={explore.href} className="button-gold max-sm:flex-1">{explore.label}</Link>
          <Link href={story.href} className="button-ghost max-sm:hidden">{story.label}</Link>
        </div>
      </div>

      {/* The stage of the film on screen, beside the buttons on wide screens. A new key replays the rise. */}
      <p className="hero-stage label absolute end-(--gutter) bottom-19 flex items-baseline gap-3 pb-16 text-cream/70 max-lg:hidden" aria-hidden="true">
        <bdi dir="ltr" className="text-gold">{String(stage + 1).padStart(2, "0")} / {String(LAST).padStart(2, "0")}</bdi>
        <span key={stage} className="stage-name inline-block min-w-40 whitespace-nowrap text-cream">{text.stages[stage].name}</span>
      </p>

      {/* The bar along the bottom, in frosted glass: who, where, what now. */}
      <div className="hero-bar label absolute inset-x-0 bottom-0 border-t border-cream/15 bg-night/35 backdrop-blur-md">
        <div className="wide grid h-14 grid-cols-2 items-center lg:h-19 lg:grid-cols-3">
          <p className="flex gap-3.5">
            <span className="text-gold">{text.since}</span>
            <span className="text-cream/75 max-lg:hidden">{text.years}</span>
          </p>
          <p className="flex justify-end gap-3.5 lg:justify-start lg:border-s lg:border-cream/15 lg:ps-10">
            <span className="text-gold max-lg:hidden">OROS</span>
            <span className="text-cream/75 max-lg:hidden">{place}</span>
            <span className="text-cream/75 lg:hidden">{text.country}</span>
          </p>
          <p className="flex items-center justify-between border-s border-cream/15 ps-10 max-lg:hidden">
            <span className="text-cream/75">{text.now}</span>
            <span className="flex items-center gap-3 text-gold">
              {text.scroll}
              <span className="scroll-hint block h-6 w-px bg-gold" />
            </span>
          </p>
        </div>
      </div>

      {/* The opening: a gold line draws the Kaakour mark, it fills, the name appears, then it lifts
          away to the film. CSS only, so it starts with the first paint; skipped for reduced motion. */}
      <div className="logo-reveal pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-night text-gold" aria-hidden="true">
        <svg viewBox="117 53 126 194" className="h-28 w-auto lg:h-36">
          <path d={logoPath} pathLength={1} fillRule="evenodd" />
        </svg>
        <span className="logo-reveal-name mt-6 flex flex-col items-center leading-none text-cream" dir="ltr">
          <span className="text-2xl font-semibold">Kaakour</span>
          <span className="mt-1.5 text-[0.625rem] tracking-[0.34em]">DEVELOPMENT</span>
        </span>
      </div>
    </section>
  );
}
