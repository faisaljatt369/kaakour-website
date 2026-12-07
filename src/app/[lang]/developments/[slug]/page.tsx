import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Faq } from "@/components/faq";
import { DiaryStrip } from "@/components/home/diary-strip";
import { PageHero } from "@/components/page-hero";
import { FactsStrip } from "@/components/project/facts-strip";
import { FloorExplorer } from "@/components/project/floor-explorer";
import { PaymentPlan } from "@/components/project/payment-plan";
import { Gallery } from "@/components/project/gallery";
import { Visit } from "@/components/visit";
import { site, whatsappHref } from "@/config/site";
import { findProject, projects } from "@/content/projects";
import { renders } from "@/content/images";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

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
  const { meta } = await getDictionary(lang);
  return { title: { absolute: meta.orosTitle }, description: meta.orosDescription };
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

  return (
    <>
      <PageHero
        height="full"
        large
        media={<Image src={renders.sunset} alt={text.sunset.alt} fill preload placeholder="blur" sizes="100vw" className="object-cover object-[34%_center] lg:object-[center_45%]" />}
        label={
          <p className="label inline-flex h-7.5 items-center border border-gold bg-night/50 px-3.5 text-gold">
            {project.status === "current" ? dict.developments.underConstruction : dict.developments.eyebrow}
          </p>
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
      <FactsStrip items={dict.facts.items.slice(0, 6)} eyebrow={dict.facts.eyebrow} image={renders.balcony} />
      <PaymentPlan text={dict.payment} request={details} />
      <FloorExplorer text={dict.explorer} message={dict.whatsapp.floor} />
      <Gallery
        eyebrow={dict.gallery.label}
        title={dict.gallery.title}
        intro={dict.gallery.intro}
        pictures={[
          { image: renders.sideDay, ...text.sideDay },
          { image: renders.sideNight, ...text.sideNight },
          { image: renders.entrance, ...text.entrance },
          { image: renders.balcony, ...text.balcony },
          { image: renders.detail, ...text.detail },
          { image: renders.view, ...text.view },
          { image: renders.sunset, ...text.sunset, position: "object-[30%_center]" },
        ]}
      />
      <DiaryStrip text={dict.diary} lang={lang} link={{ href: site.instagram, label: dict.footer.follow }} />
      <Faq text={dict.faq} />
      <Visit text={dict.visit} book={book} />
    </>
  );
}
