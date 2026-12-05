import Link from "next/link";
import { Suspense } from "react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

import { HeaderFrame } from "./header-frame";
import { site } from "@/config/site";

import { LanguageSwitch } from "./language-switch";
import { NavLink } from "./nav-link";
import { Logo } from "./logo";
import { SiteMenu } from "./site-menu";

type SiteHeaderProps = {
  lang: Locale;
  dict: Dictionary;
};

export function SiteHeader({ lang, dict }: SiteHeaderProps) {
  const base = `/${lang}`;
  const items = [
    { href: base, label: dict.nav.home, exact: true },
    { href: `${base}/developments/oros`, label: dict.nav.developments },
    { href: `${base}/story`, label: dict.nav.story },
    { href: `${base}/contact`, label: dict.nav.contact },
  ];

  const links = items.slice(1);

  return (
    <HeaderFrame>
      <div className="mx-auto grid h-17 max-w-[90rem] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 lg:h-22 lg:px-10">
        <div className="flex items-center gap-2 lg:gap-8">
          <Suspense fallback={null}>
            {/* On wide screens the links are visible, so the menu button is only for smaller ones. */}
            <div className="xl:hidden">
              <SiteMenu items={items} dict={dict} />
            </div>
          </Suspense>
          <nav aria-label={dict.nav.label} className="hidden items-center gap-7 text-[0.9375rem] xl:flex">
            {links.map((link) => (
              <Suspense key={link.href} fallback={null}>
                <NavLink href={link.href} className="nav-link" activeClassName="is-active">
                  {link.label}
                </NavLink>
              </Suspense>
            ))}
          </nav>
        </div>

        <Link href={base} className="transition-opacity hover:opacity-80">
          <Logo label={dict.brand.logoLabel} size="large" />
        </Link>

        <div className="flex items-center justify-end gap-6 text-[0.9375rem]">
          {/* Both sales numbers, stacked beside a small "Sales" label and a thin gold rule. */}
          <div className="flex items-center gap-3.5 max-xl:hidden">
            <span className="label text-gold">{dict.contact.sales}</span>
            <span className="h-8 w-px bg-gold/50" aria-hidden="true" />
            <span className="flex flex-col">
              {site.phones.map((phone) => (
                <a key={phone.href} href={phone.href} dir="ltr" className="header-phone">
                  {phone.display}
                </a>
              ))}
            </span>
          </div>
          {/* The switch reads the current address in the browser, so it renders inside Suspense. */}
          <Suspense fallback={null}>
            <LanguageSwitch
              current={lang}
              label={dict.language.switchTo}
              ariaLabel={dict.language.switchLabel}
              className={`nav-link ${lang === "en" ? "font-[family-name:var(--font-arabic-sans)]" : ""}`}
            />
          </Suspense>
          <Link href={`${base}/contact#book`} className="button-gold max-lg:hidden">
            {dict.nav.bookVisit}
          </Link>
        </div>
      </div>
    </HeaderFrame>
  );
}
