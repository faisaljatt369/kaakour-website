"use client";

import Image from "next/image";
import { useState } from "react";

import { Arrow } from "@/components/arrow";
import { site, whatsappHref } from "@/config/site";
import { renders } from "@/content/images";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { coverSize } from "@/lib/cover-size";

type FloorExplorerProps = {
  text: Dictionary["explorer"];
  // The WhatsApp message for the chosen floor; "{floor}" is replaced with its name.
  message: string;
};

// Outlines traced on Kostya's back view (back-day.jpg and back-dusk.jpg share one camera), in its
// pixels scaled to 1600 x 894: four residential floors between the balcony slabs, the front face to
// the corner at x 890 and the side face to x 1047. Traced by eye on 9 Dec; redraw them if the image
// changes.
const FLOORS = [
  { level: 4, points: "505,262 890,258 1047,265 1047,365 890,368 505,360" },
  { level: 3, points: "505,360 890,368 1047,365 1047,466 890,478 505,462" },
  { level: 2, points: "505,462 890,478 1047,466 1047,570 890,595 505,565" },
  { level: 1, points: "505,565 890,595 1047,570 1047,668 890,710 505,665" },
];

// Day and dusk share one shape, so one size fits both.
const sizes = `(min-width: 64rem) ${coverSize(renders.backDay, "63vw", "44rem")}, 100vw`;

export function FloorExplorer({ text, message }: FloorExplorerProps) {
  const [selected, setSelected] = useState(3);
  const [hovered, setHovered] = useState<number | null>(null);
  const [night, setNight] = useState(true);
  const shown = hovered ?? selected;

  return (
    <section id="explorer" aria-labelledby="explorer-title" className="grid bg-night lg:grid-cols-[1.6fr_1fr]">
      <div className="wipe relative aspect-1800/1005 overflow-hidden text-cream lg:aspect-auto lg:min-h-[44rem]">
        <Image src={renders.backDay} alt={text.imageAlt} fill placeholder="blur" sizes={sizes} className="object-cover" />
        {/* Dusk sits on top and fades in, so the switch is instant and the outlines stay in place. */}
        <Image src={renders.backDusk} alt="" fill sizes={sizes} className={`object-cover transition-opacity duration-700 ${night ? "opacity-100" : "opacity-0"}`} />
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
