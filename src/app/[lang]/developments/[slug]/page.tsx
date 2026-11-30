import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageIntro } from "@/components/page-intro";
import { findProject, projects } from "@/content/projects";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

type Props = PageProps<"/[lang]/developments/[slug]">;

// One page per project. A new project only needs a new entry in the project list.
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  return project ? { title: project.name } : {};
}

// A project address that was not built ahead of time is resolved on request,
// so the lookup sits inside Suspense and the rest of the page can show at once.
export default function ProjectPage({ params }: Props) {
  return (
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

  return (
    <PageIntro eyebrow={dict.developments.eyebrow} title={project.name}>
      <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-lg text-text">
        <span>{project.location[lang]}</span>
        {project.status === "current" ? (
          <span className="label inline-flex items-center gap-2 rounded-full bg-panel-raised px-4 py-2.5">
            <span className="size-2 rounded-full bg-reserved" aria-hidden="true" />
            {dict.developments.underConstruction}
          </span>
        ) : null}
      </p>
    </PageIntro>
  );
}
