import { site } from "@/config/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

type SiteFooterProps = {
  dict: Dictionary;
};

export function SiteFooter({ dict }: SiteFooterProps) {
  return (
    <footer className="bg-stone px-6 pt-14 pb-28 text-stone-ink lg:px-24 lg:pb-12">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="label text-gold-dark">{dict.contact.sales}</p>
          <ul className="mt-3 font-serif text-4xl leading-tight">
            {site.phones.map((phone) => (
              <li key={phone.href}>
                {/* Phone numbers always read left to right, also on the Arabic site. */}
                <a href={phone.href} dir="ltr" className="transition-colors hover:text-gold-dark">
                  {phone.display}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="label flex flex-col gap-3 text-stone-muted lg:items-end">
          <a href={site.instagram} className="text-stone-ink transition-colors hover:text-gold-dark">
            {dict.footer.instagram}
          </a>
          <span>{dict.footer.location}</span>
          <span>© {dict.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
}
