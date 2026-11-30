import Link from "next/link";

import { site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type MobileBarProps = {
  lang: Locale;
  dict: Dictionary;
};

// Always-visible actions on phones. WhatsApp joins this bar once the sales WhatsApp number is confirmed.
export function MobileBar({ lang, dict }: MobileBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_1.6fr] gap-2 border-t border-text/15 bg-ink/85 px-3 py-2.5 backdrop-blur-xl lg:hidden">
      <a
        href={site.phones[0].href}
        className="label flex min-h-12 items-center justify-center rounded-full border border-text/30 text-text"
      >
        {dict.nav.call}
      </a>
      <Link
        href={`/${lang}/contact`}
        className="label flex min-h-12 items-center justify-center rounded-full bg-gold font-medium text-ink"
      >
        {dict.nav.bookVisit}
      </Link>
    </div>
  );
}
