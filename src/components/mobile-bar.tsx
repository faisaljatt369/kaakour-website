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
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-3 border-t border-cream/15 bg-night px-4 text-cream py-3 lg:hidden">
      <a href={site.phones[0].href} className="button-ghost">{dict.nav.call}</a>
      <Link href={`/${lang}/contact#book`} className="button-gold">{dict.nav.bookVisit}</Link>
    </div>
  );
}
