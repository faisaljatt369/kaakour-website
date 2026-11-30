"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavLinkProps = {
  href: string;
  // The home link must match exactly, or it would be marked active on every page.
  exact?: boolean;
  className: string;
  activeClassName: string;
  onNavigate?: () => void;
  children: ReactNode;
};

export function NavLink({ href, exact, className, activeClassName, onNavigate, children }: NavLinkProps) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${className} ${active ? activeClassName : ""}`}
      onClick={onNavigate}
    >
      {children}
    </Link>
  );
}
