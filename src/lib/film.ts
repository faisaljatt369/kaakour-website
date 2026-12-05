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

// The same film cut into still frames for the scroll-driven opening on the homepage: 8 a second at
// 1920 x 1080 for wide screens (12 MB) and at 810 x 1440 from the 9:16 film for upright screens
// (11 MB). Kostya's camera moves slowly, and frames blend into each other, so 8 a second is smooth.
export const SCROLL_FRAMES = { wide: 208, upright: 217 } as const;
// The film opens on black for about two seconds; the scroll film starts at the first frame where the
// blueprint shows, so the top of the page is never a black screen.
export const SCROLL_FIRST = { wide: 15, upright: 11 } as const;

export const scrollFrame = (index: number, portrait: boolean): string =>
  `${FILM_FOLDER}/scroll-hd/${portrait ? "m" : "d"}/${String(index + 1).padStart(3, "0")}.webp`;
