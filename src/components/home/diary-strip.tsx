import Image from "next/image";

import { diary } from "@/content/images";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type DiaryStripProps = {
  text: Dictionary["diary"];
  lang: Locale;
  // A button beside the heading, such as the Instagram account with more updates.
  link?: { href: string; label: string };
};

// The site photos edge to edge, with the date on each picture. Kept to a few strong photos.
export function DiaryStrip({ text, lang, link }: DiaryStripProps) {
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(lang === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date));

  const photos = diary.flatMap((day) =>
    day.photos.map((photo, index) => ({ photo, date: day.date, caption: text.days[day.key].alts[index] })),
  );

  return (
    <section id="diary" aria-labelledby="diary-strip-title" className="bg-night pt-18 text-cream lg:pt-25">
      <div className="wide flex flex-wrap items-end justify-between gap-6 pb-8 lg:pb-11">
        <div>
          <p className="eyebrow text-gold">{text.eyebrow}</p>
          <h2 id="diary-strip-title" className="title-1 mt-5">{text.title}</h2>
        </div>
        {link ? <a href={link.href} className="button-ghost max-sm:hidden">{link.label}</a> : <p className="max-w-xs text-sm text-cream/70">{text.intro}</p>}
      </div>
      {/* A row that swipes sideways on phones, one column per photo from 64rem. */}
      <ul aria-label={text.title} className="flex snap-x snap-mandatory gap-0.5 overflow-x-auto [scrollbar-width:none] lg:grid lg:grid-flow-col lg:auto-cols-fr lg:overflow-visible">
        {photos.map(({ photo, date, caption }) => (
          <li key={photo.src} className="wipe relative h-100 w-[80vw] shrink-0 snap-start overflow-hidden sm:w-[46vw] lg:h-150 lg:w-auto">
            <Image src={photo} alt={caption} fill placeholder="blur" sizes="(min-width: 64rem) 34vw, 80vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.7,0.1,1)] hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/92 to-transparent px-5 pt-24 pb-5 lg:px-7 lg:pb-7">
              <p className="label text-gold">{formatDate(date)}</p>
              <p className="mt-1.5 text-[0.9375rem]">{caption}</p>
            </div>
          </li>
        ))}
      </ul>
      {link ? (
        <div className="wide py-8 sm:hidden">
          <a href={link.href} className="button-ghost w-full">{link.label}</a>
        </div>
      ) : null}
    </section>
  );
}
