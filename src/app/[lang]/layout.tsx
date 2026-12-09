import type { Metadata } from "next";
import { Amiri, Bodoni_Moda, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import { notFound } from "next/navigation";

import { MagneticButtons } from "@/components/magnetic-buttons";
import { MobileBar } from "@/components/mobile-bar";
import { Parallax } from "@/components/parallax";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { indexable, siteUrl } from "@/config/site";
import { SmoothScroll } from "@/components/smooth-scroll";
import { directionOf, hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

import "../globals.css";

// The optical size axis gives headlines the fine, high-contrast display cut instead of the text cut.
const latinSerif = Bodoni_Moda({
  variable: "--font-latin-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const latinSans = Inter({
  variable: "--font-latin-sans",
  subsets: ["latin"],
});

// The Arabic fonts are not preloaded, so English visitors do not download them.
const arabicSerif = Amiri({
  variable: "--font-arabic-serif",
  subsets: ["arabic"],
  weight: ["400", "700"],
  preload: false,
});

const arabicSans = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic-sans",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  preload: false,
});

// Builds /en and /ar ahead of time.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const dict = await getDictionary(lang);
  return {
    // Shared-link pictures and canonical addresses are written relative to the site's own address.
    metadataBase: new URL(`${siteUrl}/`),
    title: { default: dict.meta.title, template: `%s | ${dict.meta.brand}` },
    description: dict.meta.description,
    // Previews stay out of search results until launch (website brief); see `indexable`.
    robots: indexable ? undefined : { index: false, follow: false },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  return (
    <html
      lang={lang}
      dir={directionOf(lang)}
      className={`${latinSerif.variable} ${latinSans.variable} ${arabicSerif.variable} ${arabicSans.variable} antialiased`}
    >
      <body className="min-h-svh">
        <a
          href="#content"
          className="button-gold sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80]"
        >
          {dict.nav.skipToContent}
        </a>
        <SiteHeader lang={lang} dict={dict} />
        <main id="content">{children}</main>
        <SiteFooter lang={lang} dict={dict} />
        <MobileBar lang={lang} dict={dict} />
        <MagneticButtons />
        <RevealOnScroll />
        <Parallax />
        <SmoothScroll />
      </body>
    </html>
  );
}
