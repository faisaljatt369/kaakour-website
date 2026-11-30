import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[lang]/story">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: (await getDictionary(lang)).story.eyebrow };
}

export default async function StoryPage({ params }: PageProps<"/[lang]/story">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  return <PageIntro eyebrow={dict.story.eyebrow} title={dict.story.title} />;
}
