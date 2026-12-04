// Points forward in the reading direction, so it flips on the Arabic site.
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
      className={`shrink-0 ${back ? "ltr:-scale-x-100" : "rtl:-scale-x-100"}`}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
