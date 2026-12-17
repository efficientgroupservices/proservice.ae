import raw from "@/content/site-content.json";
import menus from "@/data/wp/menus.json";

export type Block =
  | { t: "p"; html: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "table"; rows: string[][] };
export type Section = { heading: string; blocks: Block[] };
export type Page = {
  path: string; slug: string; kind: "home" | "country" | "page"; name: string; h1: string; title: string;
  description: string; canonical: string; summary: string | null; price: number | null; time: string | null;
  sections: Section[]; modified: string; needsContent: boolean;
};
export type Post = {
  path: string; slug: string; name: string; title: string; description: string; date: string; modified: string;
  excerpt: string; html: string; categories: { name: string; slug: string }[]; tags: { name: string; slug: string }[]; image: string | null;
};
export type Archive = { path: string; type: string; name: string; title: string; description: string; posts: string[] };

const data = raw as unknown as { pages: Page[]; posts: Post[]; archives: Archive[] };
export const pages = data.pages;
// Scheduled posts: a post goes live on its date (Dubai time). Each build includes only posts
// dated today or earlier, so a post with a future date stays hidden until a build on or after
// that date (see .github/workflows/publish-scheduled.yml). PUBLISH_DATE=YYYY-MM-DD overrides "today".
const today = process.env.PUBLISH_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(new Date());
export const scheduledPosts = data.posts.filter((p) => p.date.slice(0, 10) > today);
export const posts = data.posts.filter((p) => p.date.slice(0, 10) <= today);
const livePostPaths = new Set(posts.map((p) => p.path));
export const archives = data.archives.map((a) => ({ ...a, posts: a.posts.filter((p) => livePostPaths.has(p)) }));
export const pageByPath = new Map(pages.map((p) => [p.path, p]));
export const postByPath = new Map(posts.map((p) => [p.path, p]));
export const archiveByPath = new Map(archives.map((a) => [a.path, a]));
export const countries = pages.filter((p) => p.kind === "country").sort((a, b) => a.name.localeCompare(b.name));

// Regions come from the old WordPress menu ("Intl Visa" > America / Asia / Africa / Europe).
type MenuItem = { id: number; parent: number; label: string; url: string };
const main = (menus as { slug: string; items: MenuItem[] }[]).find((m) => m.slug === "new-main-menu")!;
const kids = (id: number) => main.items.filter((i) => i.parent === id);
const intl = main.items.find((i) => i.url === "/international-visa-services/")!;
export const regions = kids(intl.id).map((r) => ({
  name: r.label === "America" ? "The Americas" : r.label,
  pages: kids(r.id).map((c) => pageByPath.get(c.url)).filter((p): p is Page => !!p && p.kind === "country"),
}));
const inRegion = new Set(regions.flatMap((r) => r.pages.map((p) => p.path)));
const rest = countries.filter((c) => !inRegion.has(c.path));
if (rest.length) regions.push({ name: "More destinations", pages: rest });

export const label = (path: string) => pageByPath.get(path)?.name ?? path;

export const groups = {
  setup: ["/business-setup/", "/trade-license-issuance/", "/trade-license-renewal/", "/amendment-of-trade-license/", "/instant-license/", "/e-trader-license/", "/freezing-of-license/", "/trade-license-liquidation-cancellation/", "/trade-license-reduction-of-payment-voucher-new/", "/license-work/"],
  uaeVisas: ["/golden-visa/", "/green-visa/", "/employment-visa/", "/family-dependents-visa/", "/partners-visa-investor-visa/", "/freelance-visa/", "/toursit-visa/", "/multiple-visa-2/", "/housemaid-visa/", "/job-seeker-visa/", "/property-owner-visa/", "/saudi-multiple-entry-visa/", "/uae-visa-service/"],
  support: ["/pro-services/", "/pro-package/", "/biz-solutions/", "/ejari/", "/vat-services/", "/insurance-services/", "/office-for-rent/"],
  company: ["/about-us/", "/who-we-are/", "/mission-vision/", "/ceo-message/", "/our-partners/", "/faqs/", "/jobs/", "/contact/", "/privacy-policy/"],
};
export function groupOf(path: string): { title: string; href: string; paths: string[] } {
  if (pageByPath.get(path)?.kind === "country") return { title: "Visas for other countries", href: "/international-visa-services/", paths: countries.map((c) => c.path) };
  if (groups.setup.includes(path)) return { title: "Business setup and trade licence", href: "/business-setup/", paths: groups.setup };
  if (groups.uaeVisas.includes(path)) return { title: "UAE visas", href: "/uae-visa-service/", paths: groups.uaeVisas };
  return { title: "Business support services", href: "/pro-services/", paths: groups.support };
}
