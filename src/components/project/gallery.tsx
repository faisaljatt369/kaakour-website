import Image from "next/image";
import type { StaticImageData } from "next/image";

import { coverSize, PHONE_SHARE } from "@/lib/cover-size";

type Picture = { image: StaticImageData; alt: string; caption: string; position?: string };

type GalleryProps = {
  eyebrow: string;
  title: string;
  intro: string;
  // The first picture runs full width, the next two share a row, the rest share the last row.
  pictures: Picture[];
};

function Tile({ picture, sizes, className }: { picture: Picture; sizes: string; className: string }) {
  return (
    <figure className={`wipe group relative overflow-hidden ${className}`}>
      <Image src={picture.image} alt={picture.alt} fill placeholder="blur" sizes={sizes} className={`object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.7,0.1,1)] group-hover:scale-[1.03] ${picture.position ?? ""}`} />
      <figcaption className="label absolute start-4 bottom-4 bg-night/70 px-3 py-1.5 text-cream lg:start-5 lg:bottom-5">{picture.caption}</figcaption>
    </figure>
  );
}

// Renders edge to edge with 2 px seams: one wide picture, a pair, then a row of smaller ones.
export function Gallery({ eyebrow, title, intro, pictures }: GalleryProps) {
  const [first, ...rest] = pictures;
  const pair = rest.slice(0, 2);
  const row = rest.slice(2);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="bg-night pt-18 text-cream lg:pt-25">
      <div className="wide flex flex-wrap items-end justify-between gap-6 pb-8 lg:pb-11">
        <div>
          <p className="eyebrow text-gold">{eyebrow}</p>
          <h2 id="gallery-title" className="title-1 mt-5">{title}</h2>
        </div>
        <p className="max-w-xs text-sm text-cream/70">{intro}</p>
      </div>
      {first ? <Tile picture={first} sizes={`(min-width: 64rem) ${coverSize(first.image, "100vw", "41rem")}, ${coverSize(first.image, "100vw", "26rem", PHONE_SHARE)}`} className="h-[26rem] lg:h-[41rem]" /> : null}
      <div className="mt-0.5 grid gap-0.5 sm:grid-cols-2">
        {pair.map((picture) => (
          <Tile
            key={picture.image.src}
            picture={picture}
            sizes={`(min-width: 64rem) ${coverSize(picture.image, "50vw", "34rem")}, (min-width: 40rem) ${coverSize(picture.image, "50vw", "22rem")}, ${coverSize(picture.image, "100vw", "22rem", PHONE_SHARE)}`}
            className="h-[22rem] lg:h-[34rem]"
          />
        ))}
      </div>
      <div className="mt-0.5 grid grid-cols-2 gap-0.5 lg:grid-cols-4">
        {row.map((picture) => (
          <Tile
            key={picture.image.src}
            picture={picture}
            sizes={`(min-width: 64rem) ${coverSize(picture.image, "25vw", "30rem")}, ${coverSize(picture.image, "50vw", "16rem", PHONE_SHARE)}`}
            className="h-[16rem] lg:h-[30rem]"
          />
        ))}
      </div>
    </section>
  );
}
