import Link from "next/link";

import { site, whatsappHref } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type MobileBarProps = {
  lang: Locale;
  dict: Dictionary;
};

// Always-visible actions on phones: WhatsApp and Book a visit (website brief, Dec 2026). WhatsApp
// opens a small list with both sales numbers; it is a plain <details>, so it works without scripts.
// Calls stay on the Contact page and in the footer. The bottom padding keeps clear of the iPhone
// home indicator.
export function MobileBar({ lang, dict }: MobileBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-3 border-t border-cream/15 bg-night px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-cream lg:hidden">
      <details className="whatsapp-menu relative">
        <summary className="button-ghost w-full">{dict.nav.whatsapp}</summary>
        <ul aria-label={dict.whatsapp.choose} className="absolute inset-x-0 bottom-full mb-3 border border-gold/40 bg-night">
          {site.phones.map((phone) => (
            <li key={phone.whatsapp} className="not-first:border-t not-first:border-gold/20">
              <a
                href={whatsappHref(phone.whatsapp, dict.whatsapp.info)}
                dir="ltr"
                className="flex min-h-12 items-center justify-center text-[0.9375rem] tracking-[0.06em] transition-colors hover:text-gold"
              >
                {phone.display}
              </a>
            </li>
          ))}
        </ul>
      </details>
      <Link href={`/${lang}/contact#book`} className="button-gold">{dict.nav.bookVisit}</Link>
    </div>
  );
}
