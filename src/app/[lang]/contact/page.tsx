import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { PageHero } from "@/components/page-hero";
import { VisitForm } from "@/components/visit-form";
import { site } from "@/config/site";
import { visitHours } from "@/config/visits";
import { diary, images } from "@/content/images";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { leadsConfigured } from "@/lib/leads";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: (await getDictionary(lang)).nav.contact };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const { contact } = dict;
  // "The site and the sea", a real photo from 30 November 2026.
  const sitePhoto = diary[0].photos[2];
  // The form shows once the database keys and the sales team's visiting hours are both in place.
  const bookingOpen = leadsConfigured() && visitHours.slots.length > 0;

  return (
    <ViewTransition enter="page-enter" exit="page-exit">
      <PageHero
        height="short"
        media={<Image src={images.wideView} alt="" fill preload placeholder="blur" sizes="100vw" className="object-cover object-[center_55%]" />}
        label={<p className="eyebrow text-gold">{dict.home.film.brand}</p>}
        title={dict.nav.contact}
        text={contact.intro}
      />

      <section className="grid bg-night text-cream lg:grid-cols-[5fr_7fr]">
        <div className="px-6 py-14 lg:py-18 lg:ps-[var(--edge)] lg:pe-14">
          <p className="eyebrow text-gold">{contact.sales}</p>
          <ul className="mt-5">
            {site.phones.map((phone) => (
              <li key={phone.href}>
                {/* Phone numbers always read left to right, also on the Arabic site. */}
                <a href={phone.href} className="flex min-h-19 items-center justify-between border-b border-gold/28 transition-colors hover:text-gold">
                  <span dir="ltr" className="font-serif text-3xl lg:text-4xl">{phone.display}</span>
                  <span className="label text-gold">{dict.nav.call}</span>
                </a>
              </li>
            ))}
          </ul>

          <p className="eyebrow mt-12 text-gold">{contact.siteLabel}</p>
          <p className="mt-4">{dict.footer.location}</p>
          <div className="wipe relative mt-5 aspect-16/10 overflow-hidden">
            <Image src={sitePhoto} alt={dict.diary.days.walls.alts[2]} fill placeholder="blur" sizes="(min-width: 64rem) 34vw, 100vw" className="object-cover" />
          </div>
          <a href={site.map} className="button-ghost mt-5 max-sm:w-full">{contact.map}</a>

          <p className="eyebrow mt-12 text-gold">{contact.follow}</p>
          <a href={site.instagram} className="mt-4 inline-block font-serif text-2xl transition-colors hover:text-gold" dir="ltr">@kaakourdevelopment</a>
          <p className="text-sm text-cream/70">{dict.footer.instagram}</p>
        </div>

        <div id="book" className="scroll-mt-22 flex flex-col justify-center bg-stone px-6 py-14 text-ink lg:px-18 lg:py-18">
          <p className="eyebrow">{dict.nav.bookVisit}</p>
          <h2 className="title-1 mt-5">{contact.title}</h2>
          {bookingOpen ? (
            <VisitForm text={dict.visitForm} lang={lang} phones={site.phones} />
          ) : (
            // Booking by phone until the form has somewhere to send its requests.
            <>
              <p className="mt-4 max-w-md text-soft">{contact.bookText}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {site.phones.map((phone, index) => (
                  <a key={phone.href} href={phone.href} dir="ltr" className={`${index === 0 ? "button-gold" : "button-ink"} max-sm:flex-1`}>
                    {phone.display}
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </ViewTransition>
  );
}
