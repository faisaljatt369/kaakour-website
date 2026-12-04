import Image from "next/image";
import Link from "next/link";

import { diary } from "@/content/images";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type DiaryStripProps = {
  text: Dictionary["diary"];
  lang: Locale;
  // Where "All site updates" leads; without it the strip shows every photo instead.
  href?: string;
};

// Site photos edge to edge, with the date on the picture. The homepage shows the two newest of each
// site day and links to the project page, which shows them all in a row that scrolls sideways.
export function DiaryStrip({ text, lang, href }: DiaryStripProps) {
  const all = !href;
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(lang === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date));

  const photos = diary.flatMap((day) =>
    day.photos.slice(0, all ? undefined : 2).map((photo, index) => ({ photo, date: day.date, caption: text.days[day.key].alts[index] })),
  );

  return (
    <section id={all ? "diary" : undefined} aria-labelledby="diary-strip-title" className="bg-night pt-18 text-cream lg:pt-25">
      <div className="wide flex flex-wrap items-end justify-between gap-6 pb-8 lg:pb-11">
        <div>
          <p className="eyebrow text-gold">{text.eyebrow}</p>
          <h2 id="diary-strip-title" className="title-1 mt-5">{text.title}</h2>
        </div>
        {href ? <Link href={href} className="button-ghost max-sm:hidden">{text.all}</Link> : <p className="max-w-xs text-sm text-cream/70">{text.intro}</p>}
      </div>
      {/* A row that swipes sideways; the homepage version becomes four columns from 64rem. */}
      <ul tabIndex={all ? 0 : undefined} aria-label={text.title} className={`flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] ${all ? "" : "lg:grid lg:grid-cols-4 lg:overflow-visible"}`}>
        {photos.map(({ photo, date, caption }) => (
          <li key={photo.src} className={`relative h-85 w-[78vw] shrink-0 snap-start overflow-hidden sm:w-[46vw] lg:h-125 ${all ? "lg:w-1/4" : "lg:w-auto"}`}>
            <Image src={photo} alt={caption} fill placeholder="blur" sizes="(min-width: 64rem) 25vw, 78vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.7,0.1,1)] hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/92 to-transparent px-5 pt-24 pb-5 lg:px-6">
              <p className="label text-gold">{formatDate(date)}</p>
              <p className="mt-1.5 text-[0.9375rem]">{caption}</p>
            </div>
          </li>
        ))}
      </ul>
      {href ? (
        <div className="wide py-8 sm:hidden">
          <Link href={href} className="button-ghost w-full">{text.all}</Link>
        </div>
      ) : null}
    </section>
  );
}
