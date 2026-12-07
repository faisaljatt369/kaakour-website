import Link from "next/link";

import { site } from "@/config/site";
import { images } from "@/content/images";
import type { Dictionary } from "@/i18n/dictionaries/en";

import { Band } from "./band";

type VisitProps = { text: Dictionary["visit"]; book: { href: string; label: string } };

// The real view from the plot, with both sales numbers large enough to tap.
export function Visit({ text, book }: VisitProps) {
  return (
    <Band image={images.wideView} alt={text.imageAlt} clip="sea" height="medium" caption={text.caption}>
      <p className="eyebrow text-gold">{text.eyebrow}</p>
      <h2 className="title-1 mt-5 max-w-xl">{text.title}</h2>
      <p className="mt-4 max-w-md text-cream/80">{text.text}</p>
      <div className="mt-7 flex flex-wrap gap-x-10 gap-y-2">
        {site.phones.map((phone) => (
          // Phone numbers always read left to right, also on the Arabic site.
          <a key={phone.href} href={phone.href} dir="ltr" className="font-serif text-3xl transition-colors hover:text-gold lg:text-[1.875rem]">
            {/* The display face draws "+" as a hairline; the body face keeps it readable. */}
            <span className="font-sans font-light">+</span>
            {phone.display.slice(1)}
          </a>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={book.href} className="button-gold max-sm:w-full">{book.label}</Link>
        <a href={site.map} className="button-ghost max-sm:w-full">{text.directions}</a>
      </div>
    </Band>
  );
}
