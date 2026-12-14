import { posts } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamic = "force-static";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// RSS feed at /feed/ — the same address WordPress used.
export function GET() {
  const items = posts.map((p) => `<item><title>${esc(p.name)}</title><link>${site.url}${p.path}</link><guid isPermaLink="true">${site.url}${p.path}</guid><pubDate>${new Date(p.date + "T00:00:00Z").toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(site.name)}</title><link>${site.url}/</link><description>${esc(site.tagline)}</description><language>en</language><atom:link href="${site.url}/feed/" rel="self" type="application/rss+xml"/>\n${items}\n</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
