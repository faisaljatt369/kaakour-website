import { notFound } from "next/navigation";

// Any address inside /en or /ar that matches no page: show the site's own 404 page (not-found.tsx)
// inside the normal header and footer, with a real 404 status for search engines.
export default function MissingPage() {
  notFound();
}
