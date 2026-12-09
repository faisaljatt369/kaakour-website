import type { Metadata } from "next";

import { pagePath } from "@/config/site";
import type { Locale } from "@/i18n/config";

type PageSeo = {
  lang: Locale;
  // The page's address after the language, such as "/story"; empty for the homepage.
  path: string;
  // The full title as people see it in search results and shared links.
  title: string;
  description: string;
  // The picture shown when the page is shared (1200 x 630, in public/og).
  image: string;
  imageAlt: string;
};

// Canonical address, the other language's address (hreflang) and the shared-link preview for one
// page. Titles here are complete, so the layout's "| Kaakour Development" is not added again.
export function pageMetadata({ lang, path, title, description, image, imageAlt }: PageSeo): Metadata {
  const url = pagePath(lang, path);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { en: pagePath("en", path), ar: pagePath("ar", path), "x-default": pagePath("en", path) },
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: lang === "ar" ? "قعقور للتطوير" : "Kaakour Development",
      locale: lang === "ar" ? "ar_LB" : "en_US",
      alternateLocale: lang === "ar" ? "en_US" : "ar_LB",
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
