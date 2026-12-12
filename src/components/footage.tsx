"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";

import { siteUrl } from "@/config/site";

// Browsers keep the loops (next.config.ts). Change this when a loop is replaced under the same name, so
// returning visitors get the new one at once.
const VERSION = "2026-12-12";

// The live site's domain without www: the same server, but the browser opens a second connection for it.
const SECOND_HOST = siteUrl.startsWith("https://www.") ? siteUrl.replace("https://www.", "https://") : "";

type FootageProps = {
  clip: string;
  // The same object position as the still underneath, when it is not centred.
  className?: string;
  // For a loop below a large film: it loads one screen early and over the second connection, so it does
  // not wait behind the film and is already playing when the visitor gets there.
  ahead?: boolean;
};

// A silent loop that exists only while it is on screen (or a screen away, with `ahead`): a video left on
// the page, even paused, costs smoothness everywhere else. Clips must be encoded at 60 frames a second.
export function Footage({ clip, className = "", ahead = false }: FootageProps) {
  if (ahead && SECOND_HOST) preconnect(SECOND_HOST);

  const areaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (still || connection?.saveData) return;

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), ahead ? { rootMargin: "100% 0px" } : { threshold: 0.15 });
    observer.observe(area);
    return () => observer.disconnect();
  }, [ahead]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !visible) return;

    const path = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/footage/${clip}-${window.innerWidth < 800 ? "small" : "large"}.mp4?v=${VERSION}`;
    // If the browser refuses to play, the picture underneath stays.
    const start = (src: string) => {
      video.src = src;
      video.play().catch(() => undefined);
    };
    // If the second address fails, use the page's own, once.
    const onError = () => start(path);
    if (ahead && SECOND_HOST) video.addEventListener("error", onError, { once: true });
    start(ahead ? `${SECOND_HOST}${path}` : path);
    return () => {
      video.removeEventListener("error", onError);
      // Frees the decoder; removing the element alone does not.
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [visible, clip, ahead]);

  return (
    <div ref={areaRef} className="absolute inset-0" aria-hidden="true">
      {visible ? (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          tabIndex={-1}
          onPlaying={(event) => event.currentTarget.classList.add("opacity-100")}
          className={`size-full object-cover opacity-0 transition-opacity duration-500 ${className}`}
        />
      ) : null}
    </div>
  );
}
