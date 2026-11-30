import type { ReactNode } from "react";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
};

// The opening block each page starts with until its real sections are built.
export function PageIntro({ eyebrow, title, children }: PageIntroProps) {
  return (
    <section className="flex min-h-svh flex-col justify-end px-6 pt-32 pb-28 lg:px-24 lg:pb-24">
      <p className="label text-gold">{eyebrow}</p>
      <h1 className="mt-6 max-w-5xl font-serif text-5xl leading-[1.05] tracking-tight text-white lg:text-8xl rtl:leading-[1.3] rtl:tracking-normal">
        {title}
      </h1>
      {children}
    </section>
  );
}
