"use client";

import { useEffect } from "react";

// How far a picture moves against the scroll, as a share of its frame's height. The picture is
// scaled up 12% in CSS (6% spare on each side), so 5% never shows an edge.
const DEPTH = 0.05;

// Large pictures (`drift`) on every page move a little slower than the page, so they seem to sit
// behind it. Done here rather than with CSS scroll timelines, which only Chrome and Safari 26
// and later support. Only `translate` changes, which the graphics card handles.
export function Parallax() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      // Looked up each time, so pictures on a page opened later are included.
      for (const item of document.querySelectorAll<HTMLElement>("main .drift")) {
        const box = (item.parentElement ?? item).getBoundingClientRect();
        if (box.bottom < 0 || box.top > height) continue;
        // -1 when the frame enters at the bottom of the screen, 1 when it leaves at the top.
        const travel = (height / 2 - (box.top + box.height / 2)) / (height / 2 + box.height / 2);
        item.style.translate = `0 ${(travel * box.height * DEPTH).toFixed(1)}px`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    document.documentElement.classList.add("has-parallax");
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.documentElement.classList.remove("has-parallax");
      document.querySelectorAll<HTMLElement>("main .drift").forEach((item) => (item.style.translate = ""));
    };
  }, []);

  return null;
}
