import type { StaticImageData } from "next/image";

// For the `sizes` of a picture that fills its box (object-cover). A wide photo in a tall box is drawn
// wider than the box, so giving only the box's width makes the browser pick a file that is too small and
// enlarge it. Pass the box's width and height as in its classes, e.g. coverSize(photo, "25vw", "30rem").
// share: for phones. Their screens pack in three dots per pixel, more than the eye can tell apart, so
// two thirds of the full size looks the same and loads faster.
export const coverSize = (image: StaticImageData, width: string, height: string, share = 1): string => {
  const ratio = ((image.width / image.height) * share).toFixed(3);
  return `max(${width}, ${height} * ${ratio})`;
};

export const PHONE_SHARE = 0.67;
