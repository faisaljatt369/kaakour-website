"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { NavLink } from "./nav-link";

type MenuItem = { href: string; label: string; exact?: boolean };

type MobileMenuProps = {
  items: MenuItem[];
  openLabel: string;
  closeLabel: string;
  menuLabel: string;
};

export function MobileMenu({ items, openLabel, closeLabel, menuLabel }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    // Stop the page behind the menu from scrolling, and let Escape close it.
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const menu = (
    <nav
      id="site-menu"
      aria-label={menuLabel}
      className="fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-ink px-6 pt-24 pb-28"
    >
      {items.map((item, index) => (
        <NavLink
          key={item.href}
          href={item.href}
          exact={item.exact}
          onNavigate={() => setOpen(false)}
          className="flex items-baseline gap-4 py-2 font-serif text-5xl text-text"
          activeClassName="text-gold"
        >
          <span className="font-sans text-xs text-gold" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-text/30 text-text"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 9h18M9 15h12"} />
        </svg>
      </button>

      {/* The header blurs what is behind it, which would trap a full-screen layer inside the pill.
          Rendering the menu on <body> lets it cover the page while the header stays on top. */}
      {open ? createPortal(menu, document.body) : null}
    </>
  );
}
