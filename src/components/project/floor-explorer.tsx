"use client";

import Image from "next/image";
import { useState } from "react";

import { Arrow } from "@/components/arrow";
import { site, whatsappHref } from "@/config/site";
import { renders } from "@/content/images";
import type { Dictionary } from "@/i18n/dictionaries/en";

type FloorExplorerProps = {
  text: Dictionary["explorer"];
  // The WhatsApp message for the chosen floor; "{floor}" is replaced with its name.
  message: string;
};

// Outlines traced on Kostya's front view (front-day.jpg and front-night.jpg share one camera), in
// its pixels scaled to 1600 x 894. Redraw them if the image changes, and check the floor count
// against the architect's drawings before launch.
const FLOORS = [
  { level: 4, points: "440,205 555,198 700,180 905,175 960,195 1065,195 1178,215 1178,335 1065,322 960,322 905,302 700,302 555,320 440,330" },
  { level: 3, points: "440,330 555,320 700,302 905,302 960,322 1065,322 1178,335 1178,452 1065,442 960,442 905,430 700,430 555,442 440,447" },
  { level: 2, points: "440,447 555,442 700,430 905,430 960,442 1065,442 1178,452 1178,566 1065,566 960,567 905,563 700,563 555,566 440,562" },
  { level: 1, points: "440,562 555,566 700,563 905,563 960,567 1065,566 1178,566 1178,615 1105,665 1065,686 960,692 905,706 700,706 555,696 510,686 510,640" },
];

export function FloorExplorer({ text, message }: FloorExplorerProps) {
  const [selected, setSelected] = useState(3);
  const [hovered, setHovered] = useState<number | null>(null);
  const [night, setNight] = useState(true);
  const shown = hovered ?? selected;

  return (
    <section id="explorer" aria-labelledby="explorer-title" className="grid bg-night lg:grid-cols-[1.6fr_1fr]">
      <div className="wipe relative aspect-1800/1005 overflow-hidden text-cream lg:aspect-auto lg:min-h-[44rem]">
        <Image src={renders.frontDay} alt={text.imageAlt} fill placeholder="blur" sizes="(min-width: 64rem) 63vw, 100vw" className="object-cover" />
        {/* Night sits on top and fades in, so the switch is instant and the outlines stay in place. */}
        <Image src={renders.frontNight} alt="" fill sizes="(min-width: 64rem) 63vw, 100vw" className={`object-cover transition-opacity duration-700 ${night ? "opacity-100" : "opacity-0"}`} />
        {/* "slice" crops the outlines exactly the way object-cover crops the picture. */}
        <svg viewBox="0 0 1600 894" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
          {/* The list beside the image does the same for keyboard and screen reader users. */}
          {FLOORS.map((floor) => (
            <polygon
              key={floor.level}
              points={floor.points}
              pathLength={1}
              onMouseEnter={() => setHovered(floor.level)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setSelected(floor.level)}
              className={`floor-shape ${shown === floor.level ? "is-on" : ""}`}
            />
          ))}
        </svg>
        <div role="group" aria-label={text.time} className="label absolute start-4 top-4 flex border border-cream/30 bg-night/60 lg:start-8 lg:top-28">
          {[false, true].map((isNight) => (
            <button
              key={String(isNight)}
              type="button"
              aria-pressed={night === isNight}
              onClick={() => setNight(isNight)}
              className={`min-h-11 px-5 transition-colors ${night === isNight ? "bg-gold text-night" : "hover:text-gold"}`}
            >
              {isNight ? text.night : text.day}
            </button>
          ))}
        </div>
      </div>

      {/* Stone panel beside the night picture, as in the approved design. */}
      <div className="flex flex-col justify-center bg-stone px-6 py-12 text-ink lg:px-14 lg:py-14">
        <p className="eyebrow">{text.eyebrow}</p>
        <h2 id="explorer-title" className="title-1 mt-5">{text.title}</h2>
        <p className="mt-3 text-soft">{text.intro}</p>
        <ul className="mt-6" aria-label={text.choose}>
          {FLOORS.map((floor) => (
            <li key={floor.level} className="border-b border-ink/15">
              <button
                type="button"
                aria-pressed={selected === floor.level}
                onMouseEnter={() => setHovered(floor.level)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(floor.level)}
                className={`floor-row ${shown === floor.level ? "is-on" : ""}`}
              >
                <span>
                  {text.floors[floor.level - 1]}
                  <span className="ms-3 text-sm text-soft">{text.perFloor}</span>
                </span>
                <Arrow />
              </button>
            </li>
          ))}
        </ul>
        {/* Availability is never shown on the site until approved: the sales team answers on WhatsApp. */}
        <a
          href={whatsappHref(site.phones[0].whatsapp, message.replace("{floor}", text.floors[selected - 1]))}
          className="button-ink mt-8 self-start"
          aria-live="polite"
        >
          {text.ask}: {text.floors[selected - 1]}
        </a>
        <p className="mt-5 text-sm text-soft">{text.note}</p>
      </div>
    </section>
  );
}
