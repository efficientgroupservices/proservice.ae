import type { NextConfig } from "next";
import redirectsList from "./data/redirects.json";

// Old WordPress addresses that were only theme sample pages are sent, permanently (301),
// to the nearest real page. The list lives in data/redirects.json.
const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async redirects() {
    return redirectsList.map((r) => ({ source: r.from, destination: r.to, statusCode: 301 as const }));
  },
};

export default nextConfig;
