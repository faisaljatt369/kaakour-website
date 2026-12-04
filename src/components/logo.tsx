// The outline traced from the brand logo PDF. The opening animation draws the same path.
export const logoPath =
  "M160.52 53.02 L160.52 93.77 L117.61 120.25 L117.61 246.16 L125.74 246.16 L125.74 124.72 L160.52 103.28 L160.52 133.23 L139.07 146.57 L139.07 246.16 L190.94 186.13 L242.4 246.16 L242.4 233.98 L195.99 180.13 L242.4 126.66 L242.4 113.69 L210.98 151.18 L210.98 84.12 Z M147.06 150.85 L160.17 142.75 L160.17 208.2 L147.06 224.15 Z M168.47 138.13 L181.55 129.74 L181.55 183.33 L168.47 200.03 Z M168.47 67.32 L168.47 128.36 L189.44 115.29 L189.44 174.66 L203.37 160.05 L203.37 88.69 Z M180 216.4 L189.34 216.4 L189.34 225.07 L180 225.07 Z M192.68 216.4 L202.02 216.4 L202.02 225.07 L192.68 225.07 Z M180 229.08 L189.34 229.08 L189.34 237.75 L180 237.75 Z M192.68 229.08 L202.02 229.08 L202.02 237.75 L192.68 237.75 Z";

type LogoProps = {
  label: string;
  className?: string;
  size?: "regular" | "large";
};

// The icon is the outline traced from the brand logo PDF, so it stays sharp at any size.
export function Logo({ label, className, size = "regular" }: LogoProps) {
  const large = size === "large";
  return (
    <span className={`inline-flex items-center ${large ? "gap-3.5" : "gap-3"} ${className ?? ""}`}>
      <svg viewBox="117 53 126 194" width={large ? 26 : 20} height={large ? 40 : 31} role="img" aria-label={label}>
        <path fill="currentColor" fillRule="evenodd" d={logoPath} />
      </svg>
      <span className="flex flex-col leading-none" dir="ltr" aria-hidden="true">
        <span className={`font-semibold ${large ? "text-[21px]" : "text-[17px]"}`}>Kaakour</span>
        <span className={`mt-1 font-medium tracking-[0.34em] ${large ? "text-[9.5px]" : "text-[8px]"}`}>DEVELOPMENT</span>
      </span>
    </span>
  );
}
