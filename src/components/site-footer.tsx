import Link from "next/link";
import { Suspense } from "react";

import { site } from "@/config/site";
import { projects } from "@/content/projects";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

import { LanguageSwitch } from "./language-switch";
import { logoPath } from "./logo";

type SiteFooterProps = {
  lang: Locale;
  dict: Dictionary;
};

const linkClass = "inline-flex min-h-11 items-center text-cream/85 transition-colors hover:text-gold";

export function SiteFooter({ lang, dict }: SiteFooterProps) {
  const base = `/${lang}`;
  const text = dict.footer;
  const oros = `${base}/developments/oros`;

  return (
    <footer className="bg-night text-cream max-lg:pb-[calc(4.75rem+env(safe-area-inset-bottom))]">
      {/* Invitation */}
      <div className="wide flex flex-col gap-8 border-t border-cream/15 py-14 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <div className="max-w-xl">
          <p className="eyebrow text-gold">{text.inviteEyebrow}</p>
          <p className="title-1 mt-5">{text.inviteTitle}</p>
          <p className="mt-4 text-cream/75">{text.inviteText}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link prefetch href={`${oros}#diary`} className="button-gold">{dict.diary.eyebrow}</Link>
          <a href={site.instagram} className="button-ghost">{text.follow}</a>
        </div>
      </div>

      {/* Columns: two on phones, so no list sits alone with an empty half beside it. */}
      <div className="wide grid grid-cols-2 gap-x-6 gap-y-9 border-t border-cream/15 py-12 lg:gap-x-10 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1.3fr] lg:py-20">
        <div className="col-span-2 lg:col-span-1">
          <svg viewBox="117 53 126 194" className="h-14 w-auto text-gold lg:h-24" aria-hidden="true">
            <path fill="currentColor" fillRule="evenodd" d={logoPath} />
          </svg>
          <p className="title-3 mt-5 lg:mt-6">{text.rights}</p>
          <p className="mt-2 max-w-xs text-cream/70">{text.about}</p>
          <p className="mt-4 max-w-xs font-serif text-gold">{text.heritage}</p>
        </div>

        <nav aria-label={text.company}>
          <h2 className="label text-gold">{text.company}</h2>
          <ul className="mt-3">
            <li><Link href={base} className={linkClass}>{dict.nav.home}</Link></li>
            <li><Link href={`${base}/story`} className={linkClass}>{dict.nav.story}</Link></li>
            <li><Link href={`${base}/contact`} className={linkClass}>{dict.nav.contact}</Link></li>
          </ul>
        </nav>

        <nav aria-label={dict.nav.developments}>
          <h2 className="label text-gold">{dict.nav.developments}</h2>
          <ul className="mt-3">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link href={`${base}/developments/${project.slug}`} className={`${linkClass} gap-2`}>
                  {project.name[lang]}
                  {project.status === "current" ? (
                    <span className="size-1.5 rounded-full bg-reserved" aria-hidden="true" />
                  ) : null}
                </Link>
                <p className="text-sm text-cream/60">
                  {project.location[lang]}
                  {project.status === "current" ? <span className="block">{dict.developments.underConstruction}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </nav>

        {/* Fully prefetched: otherwise the page opens before the section exists and cannot scroll to it. */}
        <nav aria-label={text.explore}>
          <h2 className="label text-gold">{text.explore}</h2>
          <ul className="mt-3">
            <li><Link prefetch href={`${oros}#explorer`} className={linkClass}>{dict.explorer.title}</Link></li>
            <li><Link prefetch href={`${oros}#gallery`} className={linkClass}>{dict.gallery.label}</Link></li>
            <li><Link prefetch href={`${oros}#diary`} className={linkClass}>{dict.diary.eyebrow}</Link></li>
            <li><Link prefetch href={`${oros}#faq`} className={linkClass}>{dict.faq.title}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="label text-gold">{dict.contact.sales}</h2>
          <ul className="mt-3">
            {site.phones.map((phone) => (
              <li key={phone.href}>
                {/* Phone numbers always read left to right, also on the Arabic site. */}
                <a href={phone.href} dir="ltr" className="title-3 inline-flex min-h-11 items-center transition-colors hover:text-gold"><span className="font-sans font-light">+</span>{phone.display.slice(1)}</a>
              </li>
            ))}
          </ul>
          <h2 className="label mt-7 text-gold">{dict.contact.siteLabel}</h2>
          <p className="mt-2 text-cream/85">{text.location}</p>
          <a href={site.map} className={`${linkClass} underline underline-offset-4`}>{text.directions}</a>
        </div>
      </div>

      {/* Closing line */}
      <div className="wide border-t border-cream/15 py-7 text-sm text-cream/60">
        <p className="max-w-4xl">{text.disclaimer}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
          <span>© {text.rights}</span>
          <div className="flex items-center gap-6">
            <Suspense fallback={null}>
              <LanguageSwitch current={lang} label={dict.language.switchTo} ariaLabel={dict.language.switchLabel} className={linkClass} />
            </Suspense>
            <a href={site.instagram} className={linkClass}>{text.instagram}</a>
            <a href="#top" className={linkClass}>{text.top}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
