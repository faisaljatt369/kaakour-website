import type { ReactNode } from "react";

type PageHeroProps = {
  // The full-width picture behind the opening; it should fill its parent.
  media: ReactNode;
  label?: ReactNode;
  title: string;
  // Project names use the larger page-name size.
  large?: boolean;
  // A short line under the title, such as a project's tagline.
  subtitle?: string;
  text?: string;
  actions?: ReactNode;
  // Short facts along the bottom edge, as on the homepage.
  bar?: string[];
  height?: "full" | "tall" | "short";
};

const heights = {
  full: "h-[calc(100svh-4.5rem)] min-h-130 lg:h-svh lg:max-h-[54rem]",
  tall: "h-[38rem] lg:h-[44rem]",
  short: "h-[30rem] lg:h-[35rem]",
};

// The opening of an inner page in Direction A: a full-width picture, dark at the top for the menu
// and at the bottom for the text. The picture and text animate in as the page opens (globals.css).
export function PageHero({ media, label, title, large = false, subtitle, text, actions, bar, height = "tall" }: PageHeroProps) {
  return (
    <section className={`relative overflow-hidden bg-night text-cream ${heights[height]}`}>
      <div className="page-open-media absolute inset-0">{media}</div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_14_19/0.62)_0,transparent_24%,rgb(12_14_19/0.05)_48%,rgb(12_14_19/0.9)_100%)]" aria-hidden="true" />
      <div className={`page-open wide absolute inset-x-0 pb-10 lg:pb-16 ${bar ? "bottom-14 lg:bottom-19" : "bottom-0"}`}>
        {label}
        <h1 className={`${large ? "title-hero tracking-[0.04em]" : "title-hero"} ${label ? "mt-5" : ""}`}>{title}</h1>
        {subtitle ? <p className="title-3 mt-3 max-w-xl">{subtitle}</p> : null}
        {text ? <p className="mt-3 max-w-xl text-cream/85 lg:text-lg">{text}</p> : null}
        {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
      {bar ? (
        <div className="page-open-bar label absolute inset-x-0 bottom-0 border-t border-gold/35 bg-night/50">
          {/* Phones show the first fact only, so nothing is cut off. */}
          <div className={`wide grid h-14 items-center lg:h-19 ${bar.length > 2 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
            {bar.map((cell, index) => (
              <p
                key={cell}
                className={`truncate ${index === 0 ? "text-gold" : "border-s border-gold/25 ps-10 text-cream/75 max-lg:hidden"}`}
              >
                {cell}
              </p>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
