import { getImageProps, type StaticImageData } from "next/image";
import type { CSSProperties } from "react";

type ClipPosterProps = {
  poster: { wide: StaticImageData; upright: StaticImageData };
  alt: string;
  // For the picture at the top of a page: fetched at once instead of when it comes near the screen.
  first?: boolean;
  className?: string;
};

// The still under a Footage clip. Phones get the first frame of the upright video and wider screens the
// wide one, at the same 800 px limit as Footage, so the picture does not change when the video starts.
export function ClipPoster({ poster, alt, first = false, className = "" }: ClipPosterProps) {
  const common = { alt, sizes: "100vw", placeholder: "blur" as const };
  const upright = getImageProps({ ...common, src: poster.upright }).props;
  const { alt: text, style, ...wide } = getImageProps({
    ...common,
    src: poster.wide,
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : undefined,
  }).props;

  // The blurred preview while the picture loads. Next puts one background on the image; here each screen
  // shape needs its own, so both are handed to CSS, which picks one at the same 800 px limit.
  const previews = {
    "--upright": upright.style?.backgroundImage,
    "--wide": style?.backgroundImage,
  } as CSSProperties;

  return (
    <picture>
      <source media="(max-width: 799px)" srcSet={upright.srcSet ?? upright.src} sizes="100vw" />
      <img
        {...wide}
        alt={text}
        style={previews}
        className={`absolute inset-0 size-full bg-(image:--upright) bg-cover bg-center object-cover text-transparent min-[800px]:bg-(image:--wide) ${className}`}
      />
    </picture>
  );
}
