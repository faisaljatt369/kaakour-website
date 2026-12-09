"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

// Wording kept here: the dictionaries are loaded on the server, and this page renders in the browser.
const TEXT = {
  en: {
    eyebrow: "Error 404",
    title: "This page could not be found",
    text: "The address may have changed. These pages will take you back to Kaakour Development and OROS.",
    links: [
      { path: "", label: "Home" },
      { path: "/developments/oros", label: "OROS" },
      { path: "/story", label: "Our story" },
      { path: "/contact", label: "Contact" },
    ],
  },
  ar: {
    eyebrow: "خطأ 404",
    title: "لم نعثر على هذه الصفحة",
    text: "ربما تغيّر العنوان. تعيدك هذه الصفحات إلى قعقور للتطوير ومشروع أوروس.",
    links: [
      { path: "", label: "الرئيسية" },
      { path: "/developments/oros", label: "أوروس" },
      { path: "/story", label: "قصتنا" },
      { path: "/contact", label: "تواصل معنا" },
    ],
  },
} as const;

// Shown, with a 404 status, for any address inside /en or /ar that does not exist.
export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const language = lang === "ar" ? "ar" : "en";
  const text = TEXT[language];

  return (
    <section className="bg-night pt-40 pb-24 text-cream lg:pt-48 lg:pb-32">
      <div className="wide max-w-2xl">
        <p className="eyebrow text-gold">{text.eyebrow}</p>
        <h1 className="title-1 mt-5">{text.title}</h1>
        <p className="mt-4 text-cream/80">{text.text}</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          {text.links.map((link, index) => (
            <li key={link.path}>
              <Link href={`/${language}${link.path}`} className={index === 0 ? "button-gold" : "button-ghost"}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
