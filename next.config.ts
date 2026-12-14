import type { NextConfig } from "next";

// GITHUB_PAGES=1 builds a static copy for the temporary preview on GitHub Pages: plain files under
// /kaakour-website, no server. Without it the build is the normal one.
const pages = process.env.GITHUB_PAGES === "1";
const basePath = pages ? "/kaakour-website" : "";

const nextConfig: NextConfig = {
  // Partial prerendering needs a server, so the static copy turns both off.
  cacheComponents: !pages,
  partialPrefetching: !pages,
  ...(pages ? { output: "export" as const, basePath, trailingSlash: true } : {}),
  // The static preview only builds .tsx route files: robots.ts, sitemap.ts and the catch-all
  // [...missing]/page.ts need a server and are left out there (the preview stays out of search, and
  // GitHub shows its own page for a missing address). The real host builds all of them.
  ...(pages ? { pageExtensions: ["tsx"] } : {}),
  env: {
    // Read by the few places that write a file address by hand (the film and the drone loops).
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    // 2560 is for sharp laptop screens; the renders and wide photos are 2752 to 3200 px wide.
    deviceSizes: [640, 828, 1200, 1920, 2560],
    minimumCacheTTL: 2678400,
    // Pages has no server to resize images, so the static copy serves them as they are.
    unoptimized: pages,
  },
  // Static hosting cannot send headers; the normal build keeps the long cache for the film.
  ...(pages
    ? {}
    : {
        async headers() {
          // Frames never change under the same name; when the film is replaced, change the folder name.
          return [
            { source: "/film/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
            // Loops are replaced under the same name when Kostya sends new cuts, so browsers keep them for
            // a day and then check again in the background: a return visit starts at once, a new cut shows
            // within a day.
            { source: "/footage/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
          ];
        },
      }),
  experimental: {
    // The on-disk cache kept serving old CSS after globals.css changed, also in production builds.
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
    // A static copy cannot run the booking form's server action, so it gets an empty stand-in.
    ...(pages ? { resolveAlias: { "@/components/visit-form": "./src/components/visit-form-static.tsx" } } : {}),
  },
};

export default nextConfig;
