// The opening film by Kostya (3 Dec 2026, "16x9 4k.mp4" and "9x16.mp4" in media/kostya). Encode it at
// 60 frames a second: a 30 fps video slows the whole page to 30. A new version goes in a new
// folder, because the files are cached for a year under their names.
// The base path is empty normally and "/kaakour-website" in the GitHub Pages preview.
export const FILM_FOLDER = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/film/v5`;
// Where each stage ends in the desktop film, in seconds: blueprint, ground, steel, concrete, icon.
// Read by eye; the phone film runs about a second longer. Replace with Kostya's times if he sends them.
export const FILM_STOPS = [0, 6.5, 11, 16.5, 21.5, 26];

export const filmVideo = (portrait: boolean): string =>
  `${FILM_FOLDER}/${portrait ? "mobile" : "desktop"}.mp4`;

// Still picture of a held frame: 0 is the opening, 1 to 5 the finished stages.
export const filmStill = (stage: number, portrait: boolean): string =>
  `${FILM_FOLDER}/${portrait ? "mobile" : "desktop"}-${stage}.webp`;
