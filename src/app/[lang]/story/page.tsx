import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { Arrow } from "@/components/arrow";
import { CountUp } from "@/components/count-up";
import { ClipPoster } from "@/components/clip-poster";
import { Footage } from "@/components/footage";
import { PageHero } from "@/components/page-hero";
import { Visit } from "@/components/visit";
import { posters, team } from "@/content/images";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { coverSize } from "@/lib/cover-size";
import { filmStill } from "@/lib/film";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/story">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta, story } = await getDictionary(lang);
  return pageMetadata({
    lang,
    path: "/story",
    title: `${story.eyebrow} | ${meta.brand}`,
    description: meta.storyDescription,
    image: "/og/story.jpg",
    imageAlt: meta.storyImageAlt,
  });
}

// The steel stage of the opening film opens the page.
const OPENING_STAGE = 3;

export default async function StoryPage({ params }: PageProps<"/[lang]/story">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const { story } = dict;
  const orosHref = `/${lang}/developments/oros`;
  // Three real photos of the team at work, different from the construction diary.
  const photos = team.map((photo, index) => ({ photo, alt: story.teamAlts[index] }));

  return (
    <ViewTransition enter="page-enter" exit="page-exit">
      <PageHero
        media={
          <picture>
            <source media="(orientation: portrait)" srcSet={filmStill(OPENING_STAGE, true)} />
            <img src={filmStill(OPENING_STAGE, false)} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[center_40%]" />
          </picture>
        }
        label={<p className="eyebrow text-gold">{dict.home.film.brand}</p>}
        title={story.eyebrow}
        subtitle={story.title}
        text={story.intro}
      />

      {/* Three dates, each under a gold line. */}
      <ol className="grid bg-night text-cream lg:grid-cols-3">
        {story.chapters.map((chapter) => (
          <li key={chapter.year} className="border-t-2 border-gold px-6 pt-10 pb-12 lg:px-14 lg:pt-12 lg:pb-14 lg:first:ps-[var(--edge)]">
            <p className="font-serif text-[2.875rem] leading-none text-gold">
              <bdi dir="ltr"><CountUp value={chapter.year} /></bdi>
            </p>
            <h2 className="label mt-5">{chapter.title}</h2>
            <p className="mt-3 max-w-sm text-[0.9375rem] text-cream/75">{chapter.text}</p>
          </li>
        ))}
      </ol>

      {/* Our approach: one line of principles and the sentence behind it. */}
      <section aria-labelledby="approach-title" className="border-t border-gold/25 bg-night text-cream">
        <div className="wide py-14 lg:py-20">
          <p className="eyebrow text-gold">{story.approachEyebrow}</p>
          <h2 id="approach-title" className="title-1 mt-5 max-w-3xl">{story.approachTitle}</h2>
          <p className="mt-4 max-w-xl text-cream/80 lg:text-lg">{story.approachText}</p>
        </div>
      </section>

      {/* The five stages of the opening film, edge to edge. */}
      <section aria-labelledby="film-title" className="bg-night pt-18 text-cream lg:pt-25">
        <div className="wide flex flex-wrap items-end justify-between gap-6 pb-8 lg:pb-11">
          <div>
            <p className="eyebrow text-gold">{story.filmEyebrow}</p>
            <h2 id="film-title" className="title-1 mt-5">{story.filmTitle}</h2>
          </div>
          <p className="max-w-xs text-sm text-cream/70">{story.filmText}</p>
        </div>
        <ol className="flex snap-x snap-mandatory gap-0.5 overflow-x-auto [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:overflow-visible">
          {dict.home.film.stages.map((stage, index) => (
            <li key={stage.name} className="wipe relative h-110 w-[70vw] shrink-0 snap-start overflow-hidden sm:w-[40vw] lg:h-130 lg:w-auto">
              {/* The upright still of each stage suits the tall tile. */}
              <Image src={filmStill(index + 1, true)} alt="" fill sizes="(min-width: 64rem) 20vw, 70vw" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/92 to-transparent px-5 pt-28 pb-6">
                <p className="label text-gold" dir="ltr">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="title-3 mt-2">{stage.name}</h3>
                <p className="mt-1.5 text-sm text-cream/75">{stage.line}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* The team at work: text beside three real photos, never full width. */}
      {/* Night between the scenes, not the light page colour. */}
      <div className="h-25 bg-night max-lg:hidden" aria-hidden="true" />
      <section aria-labelledby="team-title" className="grid bg-night text-cream lg:grid-cols-[5fr_7fr]">
        <div className="flex flex-col justify-center px-6 py-14 lg:py-18 lg:ps-[var(--edge)] lg:pe-14">
          <p className="eyebrow text-gold">{dict.home.built.title}</p>
          <h2 id="team-title" className="title-1 mt-5">{story.teamTitle}</h2>
          <p className="mt-4 text-cream/80">{story.teamText}</p>
          <Link href={`${orosHref}#diary`} className="button-ghost mt-8 self-start max-sm:w-full">{dict.diary.see}</Link>
        </div>
        <div className="grid grid-cols-3 gap-0.5">
          {photos.map(({ photo, alt }) => (
            <div key={photo.src} className="wipe relative h-72 overflow-hidden lg:h-full lg:min-h-130">
              <Image src={photo} alt={alt} fill placeholder="blur" sizes={`(min-width: 64rem) ${coverSize(photo, "20vw", "33rem")}, ${coverSize(photo, "33vw", "18rem")}`} className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* OROS, under construction now. */}
      <div className="h-25 bg-night max-lg:hidden" aria-hidden="true" />
      <section aria-labelledby="oros-title" className="wipe relative h-[36rem] overflow-hidden bg-night text-cream lg:h-160">
        <div className="drift absolute inset-0">
          {/* Kostya's film pulling back from the driveway to the whole building, as a loop. On
              phones it sits at its lower edge, which lifts the building above the text. */}
          <ClipPoster poster={posters.reveal} alt={dict.gallery.renders.backDay.alt} className="max-md:object-bottom" />
          <Footage clip="oros-reveal" className="max-md:object-bottom" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(12_14_19/0.95)_0,rgb(12_14_19/0.5)_36%,transparent_62%)] lg:bg-[linear-gradient(90deg,rgb(12_14_19/0.82)_0,rgb(12_14_19/0.45)_38%,transparent_62%)] rtl:lg:bg-[linear-gradient(270deg,rgb(12_14_19/0.82)_0,rgb(12_14_19/0.45)_38%,transparent_62%)]" aria-hidden="true" />
        <div className="wide absolute inset-x-0 bottom-0 pb-8 lg:pb-18">
          <p className="label inline-flex h-7.5 items-center border border-gold bg-night/50 px-3.5 text-gold">{dict.developments.underConstruction}</p>
          <h2 id="oros-title" className="title-hero mt-5 tracking-[0.04em]">{dict.oros.name}</h2>
          <p className="mt-3 max-w-md">{dict.home.projects.oros}</p>
          <Link href={orosHref} className="button-gold mt-7 max-sm:w-full">
            {dict.home.projects.explore} <Arrow />
          </Link>
        </div>
      </section>

      <Visit text={dict.visit} book={{ href: `/${lang}/contact#book`, label: dict.nav.bookVisit }} />
    </ViewTransition>
  );
}
