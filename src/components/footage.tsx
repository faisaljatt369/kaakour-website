"use client";

import { useEffect, useRef, useState } from "react";

// Browsers keep the loops (next.config.ts). Change this when a loop is replaced under the same name, so
// returning visitors get the new one at once.
const VERSION = "2026-12-12";

// className: the same object position as the still underneath, when it is not centred.
type FootageProps = { clip: string; className?: string };

// A silent loop that exists only while it is on screen: a video left on the page, even paused,
// costs smoothness everywhere else. Clips must be encoded at 60 frames a second.
export function Footage({ clip, className = "" }: FootageProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (still || connection?.saveData) return;

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !visible) return;

    video.src = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/footage/${clip}-${window.innerWidth < 800 ? "small" : "large"}.mp4?v=${VERSION}`;
    // If the browser refuses to play, the picture underneath stays.
    video.play().catch(() => undefined);
    return () => {
      // Frees the decoder; removing the element alone does not.
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [visible, clip]);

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
