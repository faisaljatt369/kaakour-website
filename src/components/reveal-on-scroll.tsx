"use client";

import { useEffect } from "react";

// What rises into view. Headings get a mask, pictures with `wipe` get a curtain; the rest fades up.
const TITLES = ".title-1, .title-hero";
const BLOCKS = ".eyebrow, .label, p, dl > div > div, li, a.button-gold, a.button-ghost, a.button-ink, .faq-item, form";
// Parts that animate on their own: the opening films and the inner page openings.
const OWN_MOTION = "[data-film], .hero-in, .page-open, .page-open-bar, .logo-reveal";
// Content on screen during the first moments of a visit was already painted by the server; it stays
// as it is, rather than vanishing and coming back.
const SETTLE_MS = 1200;

// Section reveal on every page: each heading, line of text, button and picture inside <main>
// animates in once as it comes into view, a little after the one before it. Uses an
// IntersectionObserver, so it works in every browser, older iPhones included. Content that arrives
// later (another page, or a part of the page that streams in) is picked up as it appears. Nothing is
// hidden until this runs, so without scripts, or with less motion asked for, pages show as they are.
export function RevealOnScroll() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const began = performance.now();
    const picked = new WeakSet<Element>();
    // A masked heading has no visible area, so the browser never reports it in view: its container
    // is watched instead (see `pick`). `watched` maps each watched element to what it brings in.
    const watched = new Map<Element, HTMLElement[]>();
    const timers = new Set<number>();

    // Elements that arrive together come in one after another, top to bottom.
    const observer = new IntersectionObserver(
      (entries) => {
        const arriving: HTMLElement[] = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          arriving.push(...(watched.get(entry.target) ?? []));
          watched.delete(entry.target);
        }
        arriving.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        arriving.forEach((element, order) => {
          const delay = Math.min(order, 6) * 90;
          element.style.transitionDelay = `${delay}ms`;
          element.classList.add("is-in");
          // Once it has arrived, the element gets its own transitions back (button hover, magnetic pull).
          const timer = window.setTimeout(() => {
            timers.delete(timer);
            element.classList.remove("rv", "rv-title", "rv-picture", "is-in");
            element.style.transitionDelay = "";
          }, delay + 1900);
          timers.add(timer);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const pick = (element: Element, kind: string, settling: boolean) => {
      if (picked.has(element) || element.closest(OWN_MOTION)) return;
      // Skip anything inside an element that already animates.
      for (let parent = element.parentElement; parent && parent !== root; parent = parent.parentElement) {
        if (picked.has(parent)) return;
      }
      picked.add(element);
      if (settling && element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add(kind);
      // A pinned element (a caption in a corner) starts lowered and can sit outside its clipped
      // container, so it is never reported in view either: its container is watched too.
      const pinned = getComputedStyle(element).position === "absolute";
      const watch = kind === "rv-title" || pinned ? element.parentElement ?? element : element;
      if (!watched.has(watch)) observer.observe(watch);
      watched.set(watch, [...(watched.get(watch) ?? []), element as HTMLElement]);
    };

    const scan = () => {
      const settling = performance.now() - began < SETTLE_MS;
      root.querySelectorAll(".wipe").forEach((element) => pick(element, "rv-picture", settling));
      root.querySelectorAll(TITLES).forEach((element) => pick(element, "rv-title", settling));
      root.querySelectorAll(BLOCKS).forEach((element) => pick(element, "rv", settling));
    };

    // New content is scanned in the same task it arrives in, before it is painted, so it never flashes.
    const mutations = new MutationObserver(scan);

    root.dataset.motion = "on";
    scan();
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      delete root.dataset.motion;
      root.querySelectorAll(".rv, .rv-title, .rv-picture").forEach((element) => {
        element.classList.remove("rv", "rv-title", "rv-picture", "is-in");
        (element as HTMLElement).style.transitionDelay = "";
      });
    };
  }, []);

  return null;
}
