import Image from "next/image";
import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";

type FactsStripProps = {
  items: { label: string; value: string }[];
  eyebrow?: string;
  // A picture behind the facts, dimmed so the text stays readable.
  image?: StaticImageData;
};

// One line icon per fact, in the order of the facts list: location, homes, apartment plan, view,
// payment, parking. A seventh fact gets no icon.
const ICONS: ReactNode[] = [
  <g key="location"><path d="M12 21s-6-5.3-6-10a6 6 0 1112 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></g>,
  <g key="homes"><path d="M4 11l8-7 8 7v9H4z" /><path d="M10 20v-6h4v6" /></g>,
  <g key="plan"><rect x="4" y="4" width="16" height="16" /><path d="M4 12h7M11 4v10M14 12h6M14 12v8" /></g>,
  <g key="view"><path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /></g>,
  <g key="payment"><rect x="4" y="5" width="16" height="15" /><path d="M4 10h16M8 3v4M16 3v4" /></g>,
  <g key="parking"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M10 16V8h3a2.5 2.5 0 010 5h-3" /></g>,
];

export function FactsStrip({ items, eyebrow, image }: FactsStripProps) {
  return (
    <section aria-label={eyebrow} className="relative overflow-hidden bg-night text-cream">
      {image ? (
        <>
          <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-night/85" aria-hidden="true" />
        </>
      ) : null}
      <div className="wide relative py-14 lg:py-18">
        {eyebrow ? <p className="eyebrow text-gold">{eyebrow}</p> : null}
        <dl className={`grid grid-cols-2 lg:grid-cols-6 ${eyebrow ? "mt-8 lg:mt-10" : ""}`}>
          {items.map((item, index) => (
            <div
              key={item.label}
              className="border-gold/25 py-5 max-lg:border-b max-lg:even:border-s max-lg:even:ps-5 max-lg:[&:nth-last-child(-n+2)]:border-b-0 lg:border-s lg:px-6 lg:py-0 lg:first:border-s-0 lg:first:ps-0"
            >
              {ICONS[index] ? (
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true" className="text-gold">
                  {ICONS[index]}
                </svg>
              ) : null}
              <dt className="label mt-4 text-gold">{item.label}</dt>
              <dd className="mt-2 text-[0.9375rem] leading-snug">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
