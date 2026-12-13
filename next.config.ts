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
  // every other address points to the real domain
  async redirects() {
    return ["www.unsent.click", "unsent-notes.vercel.app", "unsent-virid.vercel.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://unsent.click/:path*",
      permanent: true,
    }));
  },
  // the OG image routes read these font files at runtime
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/**"],
    "/s/[id]/opengraph-image": ["./assets/**"],
  },
};

export default nextConfig;
