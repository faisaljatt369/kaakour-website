"use client";

import { useEffect, useRef } from "react";

import { site } from "@/config/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

import { NavLink } from "./nav-link";

type SiteMenuProps = {
  items: { href: string; label: string; exact?: boolean }[];
  dict: Dictionary;
};

// A native dialog: the browser handles focus, Escape and blocking the page behind it.
export function SiteMenu({ items, dict }: SiteMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClick = (event: MouseEvent) => {
      // A click on the dimmed area lands on the dialog itself.
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener("click", onClick);
    return () => dialog.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={dict.nav.openMenu}
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex min-h-11 min-w-11 items-center gap-3 hover:text-gold"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <path d="M2 8h20M2 16h20" />
        </svg>
        <span className="text-[0.9375rem] max-lg:hidden" aria-hidden="true">{dict.nav.menu}</span>
      </button>

      <dialog ref={dialogRef} aria-label={dict.nav.menuLabel} className="menu">
        <div className="flex min-h-full flex-col p-6 lg:p-10">
          <button type="button" aria-label={dict.nav.closeMenu} onClick={close} className="inline-flex size-11 items-center hover:text-gold">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
          <nav aria-label={dict.nav.label} className="mt-8 flex flex-col">
            {items.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                exact={item.exact}
                onNavigate={close}
                className="title-2 border-b border-cream/15 py-4 transition-colors hover:text-gold"
                activeClassName="text-gold"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto pt-10 text-[0.9375rem]">
            <p className="label text-gold">{dict.contact.sales}</p>
            {site.phones.map((phone) => (
              <a key={phone.href} href={phone.href} dir="ltr" className="flex min-h-10 items-center hover:text-gold rtl:justify-end">
                {phone.display}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
