import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  return <PageIntro eyebrow={dict.home.eyebrow} title={dict.brand.statement} />;
}
