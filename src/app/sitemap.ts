import type { MetadataRoute } from "next";

import { pagePath, siteUrl } from "@/config/site";
import { projects } from "@/content/projects";
import { locales } from "@/i18n/config";

// Every public page in both languages, each listing its other-language version. The second
// homepage version (/home-v2) is left out on purpose: it is kept out of search.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/story", "/contact", ...projects.map((project) => `/developments/${project.slug}`)];
  const lastModified = new Date();
  return paths.flatMap((path) =>
    locales.map((lang) => ({
      url: `${siteUrl}${pagePath(lang, path)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(locales.map((other) => [other, `${siteUrl}${pagePath(other, path)}`])),
      },
    })),
  );
}
