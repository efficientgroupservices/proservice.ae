import type { MetadataRoute } from "next";
import { archives, pages, posts } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamic = "force-static"; // needed for the static export: written once at build time

// Same addresses as the old WordPress sitemaps, minus the redirected sample pages.
export default function sitemap(): MetadataRoute.Sitemap {
  const newest = posts.map((p) => p.modified).sort().at(-1);
  return [
    ...pages.filter((p) => p.canonical === p.path).map((p) => ({ url: site.url + p.path, lastModified: p.path === "/blog/" ? newest : p.modified, priority: p.path === "/" ? 1 : 0.8 })),
    ...posts.map((p) => ({ url: site.url + p.path, lastModified: p.modified, priority: 0.6 })),
    ...archives.map((a) => ({ url: site.url + a.path, lastModified: newest, priority: 0.3 })),
  ];
}
