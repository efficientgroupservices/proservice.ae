import { countries, groups, pageByPath, posts } from "@/lib/content";
import { site, addressLine } from "@/lib/site";

export const dynamic = "force-static";
const line = (p: string) => { const x = pageByPath.get(p); return x ? `- [${x.h1}](${site.url}${p})` : ""; };

export function GET() {
  const text = `# ${site.name}

> ${site.name} is a Dubai company providing PRO services (government paperwork for companies), business setup and trade licence services, UAE visas, and travel visa applications for ${countries.length} countries. In business since ${site.foundingYear}.

- Address: ${addressLine}
- Phone and WhatsApp: ${site.phones.map((p) => p.display).join(", ")}
- Email: ${site.email}
- Hours: ${site.hours}

## Business setup and trade licence
${groups.setup.map(line).filter(Boolean).join("\n")}

## UAE visas
${groups.uaeVisas.map(line).filter(Boolean).join("\n")}

## Business support
${groups.support.map(line).filter(Boolean).join("\n")}

## Visas for other countries
${countries.map((c) => `- [${c.h1}](${site.url}${c.path})`).join("\n")}

## Articles
${posts.map((p) => `- [${p.name}](${site.url}${p.path})`).join("\n")}

## Company
${["/about-us/", "/contact/", "/faqs/", "/privacy-policy/"].map(line).filter(Boolean).join("\n")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
