import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { siteUrl } from "@/config/site";
import { defaultLocale, hasLocale } from "@/i18n/config";
import type { Locale } from "@/i18n/config";

// Every page lives under /en or /ar. A request without one is sent to the visitor's language.
const pickLocale = (request: NextRequest): Locale => {
  const header = request.headers.get("accept-language") ?? "";
  const first = header.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("ar") ? "ar" : defaultLocale;
};

// The one address search engines should use, e.g. kaakourdevelopment.com (from NEXT_PUBLIC_SITE_URL).
const mainHost = new URL(siteUrl).host;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // The other version of the domain (with or without www) moves permanently to the main address, so
  // Google sees one site, not two. Only active once NEXT_PUBLIC_SITE_URL names the real domain.
  const host = request.headers.get("host") ?? "";
  const bareHost = mainHost.replace(/^www\./, "");
  if (host !== mainHost && (host === bareHost || host === `www.${bareHost}`)) {
    return NextResponse.redirect(`${siteUrl}${pathname}${search}`, 301);
  }

  const firstSegment = pathname.split("/")[1] ?? "";

  if (hasLocale(firstSegment)) return;

  const url = request.nextUrl.clone();
  url.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next.js internals and any file with an extension (images, icons, fonts).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
