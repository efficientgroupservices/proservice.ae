import type { NextConfig } from "next";
import redirectsList from "./data/redirects.json";

// The site is built as plain HTML files into the "out" folder (output: "export"),
// so a static host can serve it with no server running.
//
// Old WordPress addresses that were only theme sample pages should be sent, permanently (301),
// to the nearest real page. The list lives in data/redirects.json. A static export does not
// apply redirects() itself (the build prints a warning): the same list has to be added as
// redirect rules at the host.
const nextConfig: NextConfig = {
  output: "export",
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
