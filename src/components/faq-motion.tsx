"use client";

import { useEffect } from "react";

const EASE = "cubic-bezier(0.2, 0.7, 0.1, 1)";

// Makes the answers in `.faq-item` slide open and closed instead of jumping. The questions are plain
// <details>, so without scripts, or with less motion asked for, they still open and close at once.
export function FaqMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onClick = (event: MouseEvent) => {
      const summary = (event.target as Element | null)?.closest(".faq-item > summary");
      const details = summary?.parentElement;
      if (!(details instanceof HTMLDetailsElement)) return;
      event.preventDefault();

      // A second click while it moves reverses it from where it is.
      details.getAnimations().forEach((animation) => animation.cancel());
      const from = details.offsetHeight;
      // Both heights are measured before the browser paints, so nothing flickers.
      const opening = !details.open;
      details.open = false;
      const closed = details.offsetHeight;
      details.open = true;
      const open = details.offsetHeight;

      details.style.overflow = "hidden";
      const animation = details.animate(
        { height: [`${from}px`, `${opening ? open : closed}px`] },
        { duration: opening ? 520 : 380, easing: EASE },
      );
      if (opening) {
        details.querySelector(":scope > :not(summary)")?.animate(
          { opacity: [0, 1], transform: ["translateY(-0.5rem)", "none"] },
          { duration: 520, easing: EASE },
        );
      }
      animation.onfinish = () => {
        details.open = opening;
        details.style.overflow = "";
      };
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
