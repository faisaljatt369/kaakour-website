import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Faq } from "@/components/faq";
import { ClipPoster } from "@/components/clip-poster";
import { Footage } from "@/components/footage";
import { JsonLd } from "@/components/json-ld";
import { DiaryStrip } from "@/components/home/diary-strip";
import { PageHero } from "@/components/page-hero";
import { FactsStrip } from "@/components/project/facts-strip";
import { FloorExplorer } from "@/components/project/floor-explorer";
import { PaymentPlan } from "@/components/project/payment-plan";
import { Gallery } from "@/components/project/gallery";
import { Visit } from "@/components/visit";
import { pagePath, site, siteUrl, whatsappHref } from "@/config/site";
import { findProject, projects } from "@/content/projects";
import { posters, renders } from "@/content/images";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/[lang]/developments/[slug]">;

// One page per project. A new project only needs a new entry in the project list.
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

// Title and description from the website brief; the title is complete, so the brand is not added.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = findProject(slug);
  if (!project || !hasLocale(lang)) return {};
  const { meta, gallery } = await getDictionary(lang);
  return pageMetadata({
    lang,
    path: `/developments/${project.slug}`,
    title: meta.orosTitle,
    description: meta.orosDescription,
    image: "/og/oros.jpg",
    imageAlt: gallery.renders.frontDusk.alt,
  });
}

// A project address that was not built ahead of time is resolved on request,
// so the lookup sits inside Suspense and the rest of the page can show at once.
export default function ProjectPage({ params }: Props) {
  return (
    // No page transition on this page: around content that streams in, React's ViewTransition held
    // it back past the first paint and the footer jumped down (layout shift 1.0, measured 4 Dec).
    <Suspense fallback={null}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: Pick<Props, "params">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();

  const project = findProject(slug);
  if (!project) notFound();

  const dict = await getDictionary(lang);
  const book = { href: `/${lang}/contact#book`, label: dict.nav.bookVisit };
  // Apartment details, prices and availability are given by the sales team on WhatsApp.
  const details = { href: whatsappHref(site.phones[0].whatsapp, dict.whatsapp.info), label: dict.oros.details };
  const { renders: text } = dict.gallery;

  const home = `${siteUrl}${pagePath(lang)}`;
  const here = `${siteUrl}${pagePath(lang, `/developments/${project.slug}`)}`;

  return (
    <>
      {/* The project, the breadcrumb shown in the opening, and the questions shown in the FAQ
          (word for word), for search engines and AI answers. Facts from the website brief only. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ApartmentComplex",
              name: project.name[lang],
              description: dict.oros.text,
              url: here,
              image: `${siteUrl}/og/oros.jpg`,
              numberOfAccommodationUnits: 12,
              address: { "@type": "PostalAddress", addressLocality: "Baassir", addressRegion: "Chouf", addressCountry: "LB" },
              geo: { "@type": "GeoCoordinates", latitude: 33.661282, longitude: 35.447071 },
              amenityFeature: [
                { "@type": "LocationFeatureSpecification", name: "Underground parking", value: true },
                { "@type": "LocationFeatureSpecification", name: "Elevator", value: true },
              ],
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: dict.nav.home, item: home },
                { "@type": "ListItem", position: 2, name: project.name[lang], item: here },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: dict.faq.items.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }}
      />
      <PageHero
        height="full"
        large
        media={
          // Kostya's film circling the building, looping behind the title; its first frame shows first.
          <>
            <ClipPoster poster={posters.orbit} alt={text.backDay.alt} first />
            <Footage clip="oros-orbit" />
            {/* On phones the text lies across the building, also when the camera is close to pale glass. */}
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(12_14_19/0.8)_0,rgb(12_14_19/0.6)_52%,transparent_80%)] lg:hidden" aria-hidden="true" />
          </>
        }
        label={
          <div>
            {/* The breadcrumb, matching the one in the structured data above. */}
            <nav aria-label={dict.nav.breadcrumb} className="label mb-5 text-cream/75">
              <ol className="flex items-center gap-2.5">
                <li><Link href={`/${lang}`} className="transition-colors hover:text-gold">{dict.nav.home}</Link></li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-cream">{project.name[lang]}</li>
              </ol>
            </nav>
            <p className="label inline-flex h-7.5 items-center border border-gold bg-night/50 px-3.5 text-gold">
              {project.status === "current" ? dict.developments.underConstruction : dict.developments.eyebrow}
            </p>
          </div>
        }
        title={project.name[lang]}
        subtitle={dict.oros.tagline}
        text={dict.oros.text}
        actions={
          <>
            <a href={details.href} className="button-gold max-sm:flex-1">{details.label}</a>
            <Link href={book.href} className="button-ghost max-sm:hidden">{book.label}</Link>
          </>
        }
        bar={dict.oros.bar}
      />
      <FactsStrip items={dict.facts.items.slice(0, 6)} eyebrow={dict.facts.eyebrow} image={renders.balconies} />
      <PaymentPlan text={dict.payment} request={details} />
      <FloorExplorer text={dict.explorer} message={dict.whatsapp.floor} />
      <Gallery
        eyebrow={dict.gallery.label}
        title={dict.gallery.title}
        intro={dict.gallery.intro}
        pictures={[
          { image: renders.frontDay, ...text.frontDay },
          { image: renders.backDay, ...text.backDay },
          { image: renders.frontDusk, ...text.frontDusk },
          { image: renders.balconies, ...text.balconies },
          { image: renders.parking, ...text.parking },
          { image: renders.view, ...text.view },
          { image: renders.backDusk, ...text.backDusk },
        ]}
      />
      <DiaryStrip text={dict.diary} lang={lang} link={{ href: site.instagram, label: dict.footer.follow }} />
      <Faq text={dict.faq} />
      <Visit text={dict.visit} book={book} />
    </>
  );
}
