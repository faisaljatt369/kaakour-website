"use client";

import { useEffect } from "react";

const BUTTONS = ".button-gold, .button-ghost, .button-ink";

// On a desktop with a mouse, buttons lean a little toward the pointer and settle back when it
// leaves. One listener for the whole page; it only moves the button with `translate`.
export function MagneticButtons() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return;

    let current: HTMLElement | null = null;

    const onMove = (event: PointerEvent) => {
      const button = (event.target as Element | null)?.closest<HTMLElement>(BUTTONS) ?? null;
      if (current && current !== button) current.style.translate = "";
      current = button;
      if (!button) return;
      const box = button.getBoundingClientRect();
      const x = (event.clientX - (box.left + box.width / 2)) * 0.18;
      const y = (event.clientY - (box.top + box.height / 2)) * 0.3;
      button.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };

    const onLeave = () => {
      if (current) current.style.translate = "";
      current = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return null;
}
