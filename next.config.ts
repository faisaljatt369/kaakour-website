import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // No image source is wider than 2400 px, so larger variants would only cost time.
    deviceSizes: [640, 828, 1200, 1920],
    minimumCacheTTL: 2678400,
  },
  async headers() {
    // Frames never change under the same name; when the film is replaced, change the folder name.
    return [{ source: "/film/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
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
  },
};

export default nextConfig;
