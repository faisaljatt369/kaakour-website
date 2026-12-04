"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

// Smooth scrolling on every page (Lenis, approved by Faisal 5 Dec): the mouse wheel glides instead of
// jumping, so the scroll film, the reveals and the parallax all move evenly. Phones keep their own
// touch scroll, which is already smooth. Off for visitors who ask for less motion.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      // Links to a section on the same page glide there too, below the header.
      anchors: { offset: -88 },
      // The photo row that swipes sideways keeps its own scrolling.
      allowNestedScroll: true,
      // The open menu is a dialog: the wheel must not move the page behind it.
      prevent: (node) => node.nodeName === "DIALOG",
      stopInertiaOnNavigate: true,
    });

    return () => lenis.destroy();
  }, []);

  return null;
}
