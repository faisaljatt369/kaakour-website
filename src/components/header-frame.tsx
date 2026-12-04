"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

// Transparent over the opening picture, solid once the page has moved. An observer on a marker
// at the top of the page tells which. The header slides away while reading down and returns on the
// way up; the scroll handler only compares two numbers once per frame.
export function HeaderFrame({ children }: { children: ReactNode }) {
  const markerRef = useRef<HTMLDivElement>(null);
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) => setAtTop(entry.isIntersecting));
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        // A few pixels of tolerance, so a trackpad's small jitter does not flick it.
        if (Math.abs(y - last) < 6) return;
        setHidden(y > last && y > 160);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div ref={markerRef} className="absolute top-0 h-12 w-px" aria-hidden="true" />
      <header
        // Keyboard users always see it: focus inside brings it back.
        onFocus={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 text-cream transition-[background-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.2,0.7,0.1,1)] motion-reduce:transition-none ${hidden ? "-translate-y-full" : ""} ${atTop ? "bg-linear-to-b from-night/75 to-transparent" : "bg-night/95 shadow-[0_1px_0_rgb(243_239_231/0.1)]"}`}
      >
        {children}
      </header>
    </>
  );
}
