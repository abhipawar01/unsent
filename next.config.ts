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
  // the old auto-generated address points to the nicer one
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "unsent-virid.vercel.app" }],
        destination: "https://unsent-notes.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
  // the OG image routes read these font files at runtime
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/**"],
    "/s/[id]/opengraph-image": ["./assets/**"],
  },
};

export default nextConfig;
