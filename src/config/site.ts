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
