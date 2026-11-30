"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Locale } from "@/i18n/config";

type LanguageSwitchProps = {
  current: Locale;
  label: string;
  ariaLabel: string;
  className?: string;
};

// Keeps the visitor on the same page and only swaps the language part of the address.
export function LanguageSwitch({ current, label, ariaLabel, className }: LanguageSwitchProps) {
  const pathname = usePathname();
  const target: Locale = current === "en" ? "ar" : "en";
  const rest = pathname.split("/").slice(2).join("/");
  const href = rest ? `/${target}/${rest}` : `/${target}`;

  return (
    <Link href={href} lang={target} aria-label={ariaLabel} className={className}>
      {label}
    </Link>
  );
}
