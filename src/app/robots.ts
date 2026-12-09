import type { MetadataRoute } from "next";

import { indexable, siteUrl } from "@/config/site";

// Once launched, every search engine and AI crawler (Googlebot, Bingbot, GPTBot, OAI-SearchBot,
// ChatGPT-User, ClaudeBot, PerplexityBot) may read the whole site. Previews are closed to all.
export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
