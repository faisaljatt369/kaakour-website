"use client";

import { useEffect } from "react";

// What rises into view. Headings get a mask, pictures with `wipe` get a curtain; the rest fades up.
const TITLES = ".title-1, .title-hero";
const BLOCKS = ".eyebrow, .label, p, dl > div > div, li, a.button-gold, a.button-ghost, a.button-ink, .faq-item, form";

// Section reveal for the page inside `.motion-test`: each heading, line of text, button and picture
// animates in once as it comes into view, a little after the one before it. Uses an
// IntersectionObserver, so it works in every browser, older iPhones included. Nothing is hidden
// until this runs, so without scripts, or with less motion asked for, the page shows as it is.
export function RevealOnScroll() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".motion-test");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const picked = new Set<Element>();
    const pick = (element: Element, kind: string) => {
      // Skip the film, and anything inside an element that already animates.
      if (element.closest("[data-film]")) return;
      for (let parent = element.parentElement; parent && parent !== root; parent = parent.parentElement) {
        if (picked.has(parent)) return;
      }
      picked.add(element);
      element.classList.add(kind);
    };
    root.querySelectorAll(".wipe").forEach((element) => pick(element, "rv-picture"));
    root.querySelectorAll(TITLES).forEach((element) => pick(element, "rv-title"));
    root.querySelectorAll(BLOCKS).forEach((element) => pick(element, "rv"));

    // A masked heading has no visible area, so the browser never reports it in view: its container
    // is watched instead. `watched` maps each watched element to the elements it brings in.
    const watched = new Map<Element, HTMLElement[]>();
    picked.forEach((element) => {
      const watch = element.classList.contains("rv-title") ? element.parentElement ?? element : element;
      watched.set(watch, [...(watched.get(watch) ?? []), element as HTMLElement]);
    });

    // Elements that arrive together come in one after another, top to bottom.
    const observer = new IntersectionObserver(
      (entries) => {
        const arriving: HTMLElement[] = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          arriving.push(...(watched.get(entry.target) ?? []));
        }
        arriving.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        arriving.forEach((element, order) => {
          const delay = Math.min(order, 6) * 90;
          element.style.transitionDelay = `${delay}ms`;
          element.classList.add("is-in");
          // Once it has arrived, the element gets its own transitions back (button hover, magnetic pull).
          window.setTimeout(() => {
            element.classList.remove("rv", "rv-title", "rv-picture", "is-in");
            element.style.transitionDelay = "";
          }, delay + 1900);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    root.dataset.motion = "on";
    watched.forEach((_, element) => observer.observe(element));

    return () => {
      observer.disconnect();
      delete root.dataset.motion;
      picked.forEach((element) => element.classList.remove("rv", "rv-title", "rv-picture", "is-in"));
    };
  }, []);

  return null;
}
