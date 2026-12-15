import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./Icons";
import { site, addressLine } from "@/lib/site";
import { label } from "@/lib/content";

const cols: { title: string; links: string[] }[] = [
  { title: "Company", links: ["/about-us/", "/who-we-are/", "/mission-vision/", "/our-partners/", "/contact/"] },
  { title: "Services", links: ["/pro-services/", "/business-setup/", "/uae-visa-service/", "/international-visa-services/", "/ejari/", "/vat-services/"] },
  { title: "Popular visas", links: ["/golden-visa/", "/freelance-visa/", "/schengen/", "/uk/", "/usa/", "/saudi-multiple-entry-visa/"] },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo variant="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">PRO services, business setup and visa services in Dubai since {site.foundingYear}.</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li className="flex gap-2"><Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{addressLine}</li>
            {site.phones.map((p) => <li key={p.tel} className="flex gap-2"><Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><a href={`tel:${p.tel}`} className="hover:text-white">{p.display}</a></li>)}
            <li className="flex gap-2"><Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a></li>
          </ul>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="text-sm font-bold uppercase tracking-wide text-white">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">{c.links.map((l) => <li key={l}><Link href={l} className="hover:text-white">{label(l)}</Link></li>)}</ul>
          </div>
        ))}
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-white">Help and news</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/blog/" className="hover:text-white">Blog and news</Link></li>
            <li><Link href="/category/visa/" className="hover:text-white">Visa articles</Link></li>
            <li><Link href="/category/business/" className="hover:text-white">Business articles</Link></li>
            <li><Link href="/faqs/" className="hover:text-white">FAQs</Link></li>
            <li><Link href="/privacy-policy/" className="hover:text-white">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-x py-5 text-sm">© {site.foundingYear} - {new Date().getFullYear()} {site.name}. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
