import Image from "next/image";
import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";

import { coverSize } from "@/lib/cover-size";

import { Footage } from "./footage";

type BandProps = {
  image: StaticImageData;
  alt: string;
  // Name of a clip in public/footage. The image shows until it plays, and instead of it where it cannot.
  clip?: string;
  height?: "full" | "tall" | "medium";
  align?: "start" | "center";
  position?: string;
  first?: boolean;
  caption?: string;
  children?: ReactNode;
};

const heights = { full: "min-h-svh", tall: "min-h-[86svh]", medium: "min-h-[68svh]" };
// The same heights for the picture's size; vh because older browsers do not read svh there.
const pictureHeights = { full: "100vh", tall: "86vh", medium: "68vh" };

// Edge-to-edge picture or footage with a small text on top.
export function Band({ image, alt, clip, height = "tall", align = "start", position = "object-center", first = false, caption, children }: BandProps) {
  // On phones a lighter file than elsewhere: these boxes are tall and a clip soon covers the picture.
  const sizes = `(min-width: 64rem) 100vw, ${coverSize(image, "100vw", pictureHeights[height], 0.55)}`;

  return (
    <section className={`relative flex overflow-hidden bg-night text-cream ${heights[height]}`}>
      <div className={`absolute inset-0 ${first ? "" : "drift"}`}>
        <Image src={image} alt={alt} fill preload={first} placeholder="blur" sizes={sizes} className={`object-cover ${position}`} />
        {clip ? <Footage clip={clip} /> : null}
      </div>
      <div
        className={`absolute inset-0 ${align === "center" ? "bg-night/55" : "bg-linear-to-t from-night/90 via-night/30 via-50% to-transparent"}`}
        aria-hidden="true"
      />
      {align === "start" ? (
        <div className="absolute inset-y-0 start-0 w-3/5 bg-linear-to-r from-night/60 to-transparent max-lg:hidden rtl:bg-linear-to-l" aria-hidden="true" />
      ) : null}
      <div
        className={`wide relative flex flex-col py-14 lg:py-20 ${align === "center" ? "items-center justify-center text-center" : "items-start justify-end"}`}
      >
        {children}
      </div>
      {caption ? <p className="absolute end-4 bottom-4 text-xs text-cream/60 lg:end-10">{caption}</p> : null}
    </section>
  );
}
