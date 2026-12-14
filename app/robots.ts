import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Search engines and AI crawlers are all allowed.
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot", "meta-externalagent"];
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }, ...AI.map((userAgent) => ({ userAgent, allow: "/" }))], sitemap: site.url + "/sitemap.xml", host: site.url };
}
