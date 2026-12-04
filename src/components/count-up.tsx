"use client";

import { useEffect, useRef } from "react";

type CountUpProps = { value: string };

// Counts a number like "1999" or "25+" up from a lower start when it comes into view. Text that is
// not a number (such as "OROS") is shown as it is. The page always contains the final value, so
// visitors without scripts, or who ask for less motion, simply see it.
export function CountUp({ value }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const match = /^(\d+)(.*)$/.exec(value);
    if (!element || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = Number(match[1]);
    const suffix = match[2];
    // Years count the last decades; small numbers count from zero.
    const start = target > 1000 ? target - 40 : 0;
    let frame = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const begun = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - begun) / 1400, 1);
          const eased = 1 - (1 - progress) ** 3;
          element.textContent = `${Math.round(start + (target - start) * eased)}${suffix}`;
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );

    // Only numbers still below the screen count; one already in view keeps its final value.
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.textContent = `${start}${suffix}`;
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
