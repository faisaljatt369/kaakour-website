import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { Arrow } from "@/components/arrow";
import { Band } from "@/components/band";
import { JsonLd } from "@/components/json-ld";
import { CountUp } from "@/components/count-up";
import { DiaryStrip } from "@/components/home/diary-strip";
import { FilmHero } from "@/components/home/film-hero";
import { ClipPoster } from "@/components/clip-poster";
import { Footage } from "@/components/footage";
import { FactsStrip } from "@/components/project/facts-strip";
import { FloorExplorer } from "@/components/project/floor-explorer";
import { Visit } from "@/components/visit";
import { pagePath, site, siteUrl } from "@/config/site";
import { images, posters, renders } from "@/content/images";
import { findProject } from "@/content/projects";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { filmStill } from "@/lib/film";
import { pageMetadata } from "@/lib/seo";

// The steel stage of the opening film, behind "who we are".
const STEEL_STAGE = 3;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return pageMetadata({ lang, path: "", title: meta.title, description: meta.description, image: "/og/home.jpg", imageAlt: meta.homeImageAlt });
}

// Direction A, "Chapters": every section is a full-width scene with its text on the picture. The
// opening film plays by itself (Faisal chose this again on 5 Dec); the version where the scroll moves
// the film is kept at /home-v2.
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const { film, statement, built, projects } = dict.home;
  const oros = findProject("oros");
  if (!oros) notFound();

  const orosHref = `/${lang}/developments/${oros.slug}`;
  const book = { href: `/${lang}/contact#book`, label: dict.nav.bookVisit };

  return (
    <ViewTransition enter="page-enter" exit="page-exit">
      {/* The company, for search engines and AI answers. Facts from the website brief only. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Kaakour Development",
          alternateName: "قعقور للتطوير",
          url: `${siteUrl}${pagePath(lang)}`,
          logo: `${siteUrl}/icon.svg`,
          foundingDate: "2026",
          description: dict.meta.description,
          telephone: site.phones.map((phone) => phone.href.replace("tel:", "")),
          address: { "@type": "PostalAddress", addressLocality: "Baassir", addressRegion: "Chouf", addressCountry: "LB" },
          sameAs: [site.instagram],
        }}
      />
      <FilmHero
        text={film}
        place={oros.location[lang]}
        explore={{ href: "#developments", label: projects.exploreAll }}
        story={{ href: `/${lang}/story`, label: dict.nav.story }}
      />

      {/* Who we are: over the steel stage of the film, with the three facts in a bar below. */}
      <section aria-labelledby="statement-title" className="relative overflow-hidden bg-night text-cream">
        <picture>
          <source media="(orientation: portrait)" srcSet={filmStill(STEEL_STAGE, true)} />
          <img src={filmStill(STEEL_STAGE, false)} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-[70%_center]" />
        </picture>
        <div className="absolute inset-0 max-lg:bg-night/85 lg:bg-[linear-gradient(90deg,rgb(12_14_19/0.95)_0,rgb(12_14_19/0.82)_45%,rgb(12_14_19/0.35)_100%)] rtl:lg:bg-[linear-gradient(270deg,rgb(12_14_19/0.95)_0,rgb(12_14_19/0.82)_45%,rgb(12_14_19/0.35)_100%)]" aria-hidden="true" />
        <div className="wide relative pt-18 lg:pt-30">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold">{statement.eyebrow}</p>
            <h2 id="statement-title" className="title-1 mt-5">{statement.title}</h2>
            <p className="mt-5 text-cream/80">{statement.text}</p>
            <Link href={`/${lang}/story`} className="button-ghost mt-8 max-sm:w-full">{dict.nav.story}</Link>
          </div>
        </div>
        <dl className="relative mt-12 border-t border-gold/35 bg-night/55 lg:mt-20">
          <div className="wide grid grid-cols-3">
            {statement.stats.map((stat) => (
              <div key={stat.value} className="flex flex-col-reverse justify-end gap-2 py-6 not-first:border-s not-first:border-gold/25 not-first:ps-3 lg:py-9 lg:not-first:ps-10">
                <dt className="text-xs leading-snug text-cream/75 lg:text-sm">{stat.caption}</dt>
                <dd className="font-serif text-[1.75rem] leading-none text-gold lg:text-[2.5rem]">
                  <bdi dir="ltr"><CountUp value={stat.value} /></bdi>
                </dd>
              </div>
            ))}
          </div>
        </dl>
      </section>

      <Band image={images.wideBuild} alt={built.imageAlt} clip="build" height="medium" caption={built.caption}>
        <div className="flex w-full flex-wrap items-end justify-between gap-8 self-stretch">
          <div className="max-w-xl">
            <p className="eyebrow text-gold">{built.eyebrow}</p>
            <h2 className="title-1 mt-5">{built.title}</h2>
            <p className="mt-4 text-cream/80">{built.text}</p>
          </div>
          <Link href={`${orosHref}#diary`} className="button-ghost max-sm:w-full">{dict.diary.see}</Link>
        </div>
      </Band>

      {/* Our developments: a heading, then one full-width scene per project. */}
      <section id="developments" aria-labelledby="developments-title" className="bg-night text-cream">
        <div className="wide flex flex-wrap items-end justify-between gap-6 pt-18 pb-8 lg:pt-28 lg:pb-14">
          <div>
            <p className="eyebrow text-gold">{dict.home.film.brand}</p>
            <h2 id="developments-title" className="title-1 mt-5">{projects.title}</h2>
          </div>
          <p className="max-w-xs text-[0.9375rem] text-cream/75">{projects.intro}</p>
        </div>
        <div className="wipe relative h-[clamp(37.5rem,80svh,45rem)] overflow-hidden">
          <div className="drift absolute inset-0">
            {/* Kostya's film of the entrance going from day to night, as a loop. On phones it
                sits at its lower edge, which lifts the building above the text. */}
            <ClipPoster poster={posters.dusk} alt={dict.gallery.renders.frontDay.alt} className="max-md:object-bottom" />
            <Footage clip="oros-dusk" className="max-md:object-bottom" ahead />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(12_14_19/0.95)_0,rgb(12_14_19/0.5)_36%,transparent_62%)] lg:bg-[linear-gradient(90deg,rgb(12_14_19/0.82)_0,rgb(12_14_19/0.45)_38%,transparent_62%)] rtl:lg:bg-[linear-gradient(270deg,rgb(12_14_19/0.82)_0,rgb(12_14_19/0.45)_38%,transparent_62%)]" aria-hidden="true" />
          <div className="wide absolute inset-x-0 bottom-0 pb-8 lg:pb-18">
            <p className="label inline-flex h-7.5 items-center border border-gold bg-night/50 px-3.5 text-gold">{dict.developments.underConstruction}</p>
            <h3 className="title-hero mt-5 tracking-[0.04em]">{oros.name[lang]}</h3>
            <p className="mt-3 max-w-md">{projects.oros}</p>
            <Link href={orosHref} className="button-gold mt-7 max-sm:w-full">
              {projects.explore} <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <FactsStrip items={dict.facts.items.slice(0, 6)} eyebrow={dict.facts.eyebrow} image={renders.balconies} />
      <FloorExplorer text={dict.explorer} message={dict.whatsapp.floor} />
      <DiaryStrip text={dict.diary} lang={lang} link={{ href: site.instagram, label: dict.footer.follow }} />
      <Visit text={dict.visit} book={book} />
    </ViewTransition>
  );
}
