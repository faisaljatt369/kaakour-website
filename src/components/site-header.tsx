import Link from "next/link";
import { Suspense } from "react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

type SiteHeaderProps = {
  lang: Locale;
  dict: Dictionary;
};

export function SiteHeader({ lang, dict }: SiteHeaderProps) {
  const base = `/${lang}`;
  const links = [
    { href: `${base}/developments/oros`, label: dict.nav.developments },
    { href: `${base}/story`, label: dict.nav.story },
    { href: `${base}/contact`, label: dict.nav.contact },
  ];
  const menuItems = [{ href: base, label: dict.nav.home, exact: true }, ...links];

  // The switch reads the current address in the browser, so it renders inside Suspense.
  const languageSwitch = (className: string) => (
    <Suspense fallback={null}>
      <LanguageSwitch
        current={lang}
        label={dict.language.switchTo}
        ariaLabel={dict.language.switchLabel}
        className={className}
      />
    </Suspense>
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 lg:pt-5">
      <div className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-full border border-text/15 bg-ink/65 py-1.5 ps-5 pe-1.5 text-text shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:w-auto lg:justify-start">
        <Link href={base} className="me-4 lg:me-6">
          <Logo label={dict.brand.logoLabel} />
        </Link>

        <nav aria-label={dict.nav.label} className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Suspense key={link.href} fallback={null}>
              <NavLink
                href={link.href}
                className="label rounded-full px-3.5 py-3 transition-colors hover:bg-text/10"
                activeClassName="bg-gold/20 text-gold-light"
              >
                {link.label}
              </NavLink>
            </Suspense>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          {languageSwitch(
            lang === "en"
              ? "inline-flex min-h-11 items-center rounded-full px-3 font-[family-name:var(--font-arabic-serif)] text-lg transition-colors hover:bg-text/10"
              : "label inline-flex min-h-11 items-center rounded-full px-3 transition-colors hover:bg-text/10",
          )}
          <Link
            href={`${base}/contact`}
            className="label hidden rounded-full bg-gold px-5 py-3.5 font-medium text-ink transition-colors hover:bg-gold-light lg:inline-flex"
          >
            {dict.nav.bookVisit}
          </Link>
          <div className="lg:hidden">
            <Suspense fallback={null}>
              <MobileMenu
                items={menuItems}
                openLabel={dict.nav.openMenu}
                closeLabel={dict.nav.closeMenu}
                menuLabel={dict.nav.menuLabel}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  );
}
