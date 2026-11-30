import "server-only";

import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

// Loaded on demand so a visitor only gets the text for the language they are reading.
const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((module) => module.en),
  ar: () => import("./dictionaries/ar").then((module) => module.ar),
};

export const getDictionary = (locale: Locale): Promise<Dictionary> => loaders[locale]();
