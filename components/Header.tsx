import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./Icons";
import { site, waLink } from "@/lib/site";
import { groups, label, regions } from "@/lib/content";

type Item = { href: string; text: string };
type Menu = { title: string; note: string; items: Item[]; all?: Item };
const pick = (paths: string[]): Item[] => paths.map((p) => ({ href: p, text: label(p) }));

// At most five top items, grouped in plain language, short lists with "View all".
const MENUS: Menu[] = [
  { title: "Business Setup", note: "Start, renew or change a company licence", items: pick(groups.setup.slice(0, 6)), all: { href: "/business-setup/", text: "View all business setup services" } },
  { title: "UAE Visas", note: "Visas to live, work or visit in the UAE", items: pick(groups.uaeVisas.slice(0, 7)), all: { href: "/uae-visa-service/", text: "View all UAE visas" } },
  { title: "Visas for Other Countries", note: "Travel visas applied for from Dubai", items: pick(["/schengen/", "/uk/", "/usa/", "/canada/", "/turkey/", "/saudi-arabia/"]), all: { href: "/international-visa-services/", text: `View all ${regions.reduce((n, r) => n + r.pages.length, 0)} countries` } },
  { title: "Business Support", note: "PRO (government paperwork) and office services", items: pick(groups.support) },
  { title: "About", note: "Who we are and how to reach us", items: pick(["/about-us/", "/mission-vision/", "/faqs/", "/contact/"]) },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-x flex h-[80px] items-center justify-between gap-4">
        <Link href="/" aria-label={`${site.name} home`}><Logo /></Link>
        <nav className="hidden items-center lg:flex" aria-label="Main menu">
          {MENUS.map((m) => (
            <div key={m.title} className="group relative">
              <button type="button" className="flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-[0.9rem] font-semibold text-ink hover:text-brand group-focus-within:text-brand">
                {m.title} <Icon name="chevron" className="h-3.5 w-3.5" />
              </button>
              <div className="invisible absolute left-0 top-full w-72 translate-y-1 rounded-xl border border-line bg-white p-3 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <p className="px-2 pb-2 text-xs text-muted">{m.note}</p>
                {m.items.map((i) => (
                  <Link key={i.href} href={i.href} className="block rounded-md px-2 py-1.5 text-sm text-ink hover:bg-mist hover:text-brand">{i.text}</Link>
                ))}
                {m.all && <Link href={m.all.href} className="mt-2 flex items-center gap-1 border-t border-line px-2 pt-2.5 text-sm font-semibold text-brand">{m.all.text} <Icon name="arrow" className="h-4 w-4" /></Link>}
              </div>
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={`tel:${site.phones[0].tel}`} className="hidden items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-navy min-[1400px]:flex"><Icon name="phone" className="h-4 w-4 text-brand" />{site.phones[0].display}</a>
          <a href={waLink("Hello ProService.ae, I would like to ask about your services.")} className="hidden whitespace-nowrap rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-accent-dark sm:inline-block" target="_blank" rel="noopener">WhatsApp Us</a>
          <details className="group/m lg:hidden">
            <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg border border-line text-navy [&::-webkit-details-marker]:hidden" aria-label="Open menu"><Icon name="menu" className="h-5 w-5" /></summary>
            <div className="absolute inset-x-0 top-[80px] max-h-[calc(100vh-80px)] overflow-y-auto border-b border-line bg-white p-4 shadow-xl">
              {MENUS.map((m) => (
                <details key={m.title} className="border-b border-line py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-2.5 font-semibold text-navy [&::-webkit-details-marker]:hidden">{m.title}<Icon name="chevron" className="h-4 w-4" /></summary>
                  <div className="pb-2">
                    {m.items.map((i) => <Link key={i.href} href={i.href} className="block py-1.5 pl-2 text-sm text-ink">{i.text}</Link>)}
                    {m.all && <Link href={m.all.href} className="block py-1.5 pl-2 text-sm font-semibold text-brand">{m.all.text}</Link>}
                  </div>
                </details>
              ))}
              <div className="mt-4 grid gap-2">
                {site.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`} className="flex items-center gap-2 text-sm font-semibold text-navy"><Icon name="phone" className="h-4 w-4 text-brand" />{p.display}</a>)}
                <a href={waLink("Hello ProService.ae, I would like to ask about your services.")} className="mt-1 rounded-lg bg-accent px-4 py-3 text-center text-sm font-bold text-white" target="_blank" rel="noopener">WhatsApp Us</a>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
