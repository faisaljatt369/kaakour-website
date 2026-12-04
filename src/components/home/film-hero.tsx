"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { logoPath } from "@/components/logo";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { FILM_STOPS, filmStill, filmVideo } from "@/lib/film";

type FilmHeroProps = {
  text: Dictionary["home"]["film"];
  place: string;
  explore: { href: string; label: string };
  story: { href: string; label: string };
};

type State = "playing" | "paused" | "ended";

const LAST = FILM_STOPS.length - 1;

// Plays once, then the video is removed and its last frame stays as a picture: a video on the
// page, even a finished one, makes the browser draw everything at the video's frame rate.
export function FilmHero({ text, place, explore, story }: FilmHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<State>("paused");
  const ended = state === "ended";

  // Starts the film when the page opens.
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    // Visitors who asked for less motion see the finished picture.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Set here and not in the markup, so a phone never downloads the desktop film. Upright screens get
    // Kostya's 9:16 version, which keeps the whole building in frame.
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    video.src = filmVideo(portrait);
    // Low-power mode can refuse to play; the first picture stays.
    video.play().catch(() => setState((current) => (current === "ended" ? current : "paused")));

    // Once the visitor has scrolled past, the film counts as seen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      setState("ended");
    });
    observer.observe(section);

    // Fetched ahead, so swapping the video for its last frame does not flash.
    new Image().src = filmStill(LAST, portrait);

    return () => {
      observer.disconnect();
      // Frees the decoder; removing the element alone does not.
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [ended]);

  const picture = ended ? LAST : 0;

  return (
    <section ref={sectionRef} aria-label={text.label} className="relative h-[calc(100svh-4.5rem)] min-h-130 w-full overflow-hidden bg-night text-cream lg:h-svh">
      {/* The first frame comes with the page, so the film area is never blank. */}
      <picture>
        <source media="(prefers-reduced-motion: reduce) and (orientation: portrait)" srcSet={filmStill(LAST, true)} />
        <source media="(prefers-reduced-motion: reduce)" srcSet={filmStill(LAST, false)} />
        <source media="(orientation: portrait)" srcSet={filmStill(picture, true)} />
        <img src={filmStill(picture, false)} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      {ended ? null : (
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setState("playing")}
          onPause={(event) => setState(event.currentTarget.ended ? "ended" : "paused")}
          onEnded={() => setState("ended")}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {/* Dark at the top for the menu and at the bottom for the text; the building stays clear. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_14_19/0.62)_0,transparent_22%,transparent_50%,rgb(12_14_19/0.92)_100%)]" aria-hidden="true" />
      {/* On wide screens the text sits on the left, so that side is shaded too. */}
      <div className="absolute inset-0 max-lg:hidden bg-[linear-gradient(90deg,rgb(12_14_19/0.6)_0,transparent_45%)] rtl:bg-[linear-gradient(270deg,rgb(12_14_19/0.6)_0,transparent_45%)]" aria-hidden="true" />

      <div className="hero-in wide absolute inset-x-0 bottom-14 pb-10 lg:bottom-19 lg:pb-16">
        <p className="eyebrow text-gold">{text.brand}</p>
        <h1 className="title-1 mt-5 max-w-xl">
          <span className="block">{text.titleStart}</span>{" "}
          <span className="block">{text.titleEnd}</span>
        </h1>
        <p className="mt-4 max-w-md text-cream/80">{text.lead}</p>
        <div className="mt-7 flex gap-3">
          <Link href={explore.href} className="button-gold max-sm:flex-1">{explore.label}</Link>
          <Link href={story.href} className="button-ghost max-sm:hidden">{story.label}</Link>
        </div>
      </div>

      {/* The bar along the bottom: who, where, what now. */}
      <div className="hero-in label absolute inset-x-0 bottom-0 border-t border-gold/35 bg-night/50">
        <div className="wide grid h-14 grid-cols-2 items-center lg:h-19 lg:grid-cols-3">
          <p className="flex gap-3.5">
            <span className="text-gold">{text.since}</span>
            <span className="text-cream/75 max-lg:hidden">{text.years}</span>
          </p>
          <p className="flex justify-end gap-3.5 lg:justify-start lg:border-s lg:border-gold/25 lg:ps-10">
            <span className="text-gold max-lg:hidden">OROS</span>
            <span className="text-cream/75">{place}</span>
          </p>
          <p className="flex justify-between border-s border-gold/25 ps-10 max-lg:hidden">
            <span className="text-cream/75">{text.now}</span>
            <span className="text-gold">{text.scroll}</span>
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
