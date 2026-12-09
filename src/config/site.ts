// Contact details from the website brief (Dec 2026): both sales numbers also take WhatsApp.
export const site = {
  phones: [
    { display: "+961 3 267 741", href: "tel:+9613267741", whatsapp: "9613267741" },
    { display: "+961 3 267 749", href: "tel:+9613267749", whatsapp: "9613267749" },
  ],
  instagram: "https://www.instagram.com/kaakourdevelopment/",
  // The exact OROS site in Baassir.
  map: "https://maps.google.com/?q=33.661282,35.447071",
} as const;

// A WhatsApp chat with a sales number, opened with a message the visitor can edit before sending.
export const whatsappHref = (number: string, message: string): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

// Where the website lives, for links in search results and shared previews: the real domain at
// launch (NEXT_PUBLIC_SITE_URL), otherwise the GitHub Pages preview or the local server.
const pagesPreview = Boolean(process.env.NEXT_PUBLIC_BASE_PATH);
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (pagesPreview ? "https://faisaljatt369.github.io/kaakour-website" : "http://localhost:3000");

// Search engines may list the site only once it is launched on its own domain: set
// NEXT_PUBLIC_SITE_INDEXABLE=1 there. Every preview stays out of search results (website brief).
export const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "1";

// The address of a page in one language. The Pages preview serves every page with a closing slash.
export const pagePath = (lang: string, path = ""): string => `/${lang}${path}${pagesPreview ? "/" : ""}`;
