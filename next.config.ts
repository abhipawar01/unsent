import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // the OG image routes read these font files at runtime
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/**"],
    "/s/[id]/opengraph-image": ["./assets/**"],
  },
};

export default nextConfig;
