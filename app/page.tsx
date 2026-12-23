import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Skyline } from "@/components/Skyline";
import { QuickEnquiry } from "@/components/QuickEnquiry";
import { EnquirySection } from "@/components/EnquirySection";
import { PostCard } from "@/components/PostCard";
import { JsonLd } from "@/components/JsonLd";
import { countries, groups, label, pageByPath, posts } from "@/lib/content";
import { site, shareImage } from "@/lib/site";

const home = pageByPath.get("/")!;
export const metadata: Metadata = { title: home.title, description: home.description, alternates: { canonical: "/" }, openGraph: { title: home.title, description: home.description, url: "/", images: [shareImage] } };

const Eyebrow = ({ children }: { children: React.ReactNode }) => <p className="text-xs font-bold uppercase tracking-widest text-brand">{children}</p>;
const tones = ["from-[#0a2540] to-[#1463d8]", "from-[#123a63] to-[#3b82f6]", "from-[#0f4fb0] to-[#0a2540]", "from-[#1e3a8a] to-[#f58220]", "from-[#0a2540] to-[#475569]"];
const destinations = ["/schengen/", "/uk/", "/usa/", "/canada/", "/turkey/"].map((p) => ({ ...pageByPath.get(p)!, photo: `/photos/dest-${p.replace(/\//g, "")}.webp` }));
const featured = [
  { path: "/business-setup/", tag: "Most asked", text: "Trade name, licence, approvals and company documents handled for you." },
  { path: "/golden-visa/", tag: "Long-term", text: "Long-term UAE residency for eligible investors, professionals and talents." },
  { path: "/pro-services/", tag: "For companies", text: "Government paperwork, visas and renewals handled by our PRO team." },
];
const short = (p: string) => pageByPath.get(p)?.h1 ?? label(p);
const serviceGroups = [
  { title: "PRO Services", icon: "doc", note: "Government paperwork handled for your company", links: ["/pro-services/", "/pro-package/", "/biz-solutions/", "/ejari/", "/vat-services/", "/insurance-services/", "/office-for-rent/"].map((p) => ({ href: p, text: short(p) })), all: { href: "/pro-services/", text: "About our PRO services" } },
  { title: "Business Setup and Trade Licence", icon: "building", note: "Start, renew, change or close a company licence", links: groups.setup.map((p) => ({ href: p, text: short(p) })), all: { href: "/business-setup/", text: "About business setup" } },
  { title: "UAE Visas", icon: "passport", note: "Visas to live, work, invest or visit in the UAE", links: groups.uaeVisas.filter((p) => p !== "/uae-visa-service/").map((p) => ({ href: p, text: short(p) })), all: { href: "/uae-visa-service/", text: "All UAE visa services" } },
  { title: "Visas for Other Countries", icon: "globe", note: `Travel visa applications from Dubai for ${countries.length} countries`, links: ["/schengen/", "/uk/", "/usa/", "/canada/", "/australia/", "/turkey/", "/saudi-arabia/", "/umrah/", "/china/", "/japan/", "/singapore/", "/south-africa/"].map((p) => ({ href: p, text: short(p) })), all: { href: "/international-visa-services/", text: `View all ${countries.length} countries` } },
];

export default function Home() {
  const options = [
    { group: "Business setup", items: groups.setup.map(label) },
    { group: "UAE visa", items: groups.uaeVisas.map(label) },
    { group: "Visa for another country", items: countries.map((c) => c.h1) },
    { group: "Business support", items: groups.support.map(label) },
  ];
  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#061a30] via-navy to-[#12508f] text-white">
        <Skyline className="absolute inset-x-0 bottom-0 -z-10 h-[78%] w-full text-[#6fb1ff]/30" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/dubai-skyline-hero.webp" srcSet="/photos/dubai-skyline-hero-800.webp 800w, /photos/dubai-skyline-hero.webp 1920w" sizes="100vw" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061a30]/95 via-[#061a30]/70 to-[#061a30]/25" />
        <div className="container-x pb-10 pt-16 lg:pb-12 lg:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold"><Icon name="shield" className="h-4 w-4 text-accent" />Serving Dubai since {site.foundingYear}</p>
          <h1 className="mt-5 max-w-3xl text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">UAE Business Setup <span className="block">and <span className="text-accent">PRO Services</span></span></h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">Company formation, business setup, visa services and PRO services handled by one experienced team, so your paperwork moves without the hassle.</p>
          <div className="mt-9 max-w-5xl"><QuickEnquiry options={options} /></div>
          <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-3 text-sm font-semibold">
            <li className="flex items-center gap-2"><Icon name="shield" className="h-5 w-5 text-accent" />{site.experience} years of experience</li>
            <li className="flex items-center gap-2"><Icon name="chat" className="h-5 w-5 text-accent" />Replies on WhatsApp</li>
            <li className="flex items-center gap-2"><Icon name="globe" className="h-5 w-5 text-accent" />Visa help for {countries.length} countries</li>
          </ul>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="container-x">
          <div className="text-center">
            <Eyebrow>Our services</Eyebrow>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">Everything your business needs</h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted">Choose a service to see what it covers and the documents required.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {serviceGroups.map((g) => (
              <article key={g.title} className="min-w-0 break-words rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon name={g.icon} className="h-6 w-6" /></span>
                  <div>
                    <h3 className="text-xl font-bold text-navy">{g.title}</h3>
                    <p className="mt-1 text-sm text-muted">{g.note}</p>
                  </div>
                </div>
                <ul className="mt-5 grid gap-x-5 gap-y-2.5 border-t border-line pt-5 text-[0.95rem] sm:grid-cols-2">
                  {g.links.map((l) => (
                    <li key={l.href}><Link href={l.href} className="flex items-start gap-2 text-ink hover:text-brand"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-accent" /><span>{l.text}</span></Link></li>
                  ))}
                </ul>
                <Link href={g.all.href} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand">{g.all.text} <Icon name="arrow" className="h-4 w-4" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="flex items-end justify-between gap-4">
          <div><Eyebrow>Travel visas from Dubai</Eyebrow><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">Popular visa destinations</h2></div>
          <Link href="/international-visa-services/" className="hidden items-center gap-1 text-sm font-semibold text-brand sm:flex">View all countries <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {destinations.map((d, i) => (
            <Link key={d.path} href={d.path} className={`group relative isolate flex h-44 flex-col justify-end overflow-hidden rounded-xl bg-gradient-to-br ${tones[i]} p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg`}>
              <Icon name="globe" className="absolute -right-4 -top-4 -z-10 h-24 w-24 text-white/10" />
              <span className="absolute inset-0 -z-10 bg-cover bg-center transition duration-300 group-hover:scale-105" style={{ backgroundImage: `url(${d.photo})` }} />
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061a30]/90 via-[#061a30]/35 to-transparent" />
              <span className="text-lg font-bold leading-tight">{d.h1}</span>
              <span className="mt-1 text-xs text-white/85">{d.price ? `From ${d.price.toLocaleString("en")} AED` : "Ask for a quote"}</span>
            </Link>
          ))}
        </div>
        <Link href="/international-visa-services/" className="mt-5 flex items-center gap-1 text-sm font-semibold text-brand sm:hidden">View all countries <Icon name="arrow" className="h-4 w-4" /></Link>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container-x py-12 text-center">
          <Eyebrow>Why choose us</Eyebrow>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">Services you can rely on</h2>
          <div className="mt-9 grid gap-8 text-left sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
            {[["shield", "Experienced team", `${site.experience} years handling government paperwork in Dubai.`], ["chat", "Fast replies", "Ask on WhatsApp and get clear next steps."], ["doc", "Documents checked", "We review your papers before they are submitted."], ["users", "One place for everything", "Licences, visas, Ejari, VAT and more under one roof."]].map(([ic, t, d]) => (
              <div key={t} className="flex gap-4 lg:px-6 first:lg:pl-0"><Icon name={ic} className="h-9 w-9 shrink-0 text-brand" /><div><h3 className="font-bold text-navy">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_2.3fr] lg:items-center">
          <div>
            <Eyebrow>Featured services</Eyebrow>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">Our most requested services</h2>
            <p className="mt-3 text-muted">From a new trade licence to long-term residency, these are the services customers ask us about most.</p>
            <Link href="/pro-services/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white hover:bg-accent-dark">PRO services in Dubai <Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {featured.map((f, i) => (
              <Link key={f.path} href={f.path} className="group overflow-hidden rounded-xl border border-line bg-white shadow-sm transition hover:shadow-md">
                <div className={`relative h-28 bg-gradient-to-br ${tones[i + 1]}`}><span className="absolute left-3 top-3 rounded-md bg-accent px-2.5 py-1 text-[11px] font-bold text-white">{f.tag}</span></div>
                <div className="p-5"><h3 className="font-bold text-navy">{label(f.path)}</h3><p className="mt-2 text-sm text-muted">{f.text}</p><span className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand">Learn more <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x">
        <div className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-r from-navy to-[#b4530a] px-7 py-10 text-white sm:px-12">
          <Skyline className="absolute inset-y-0 right-0 -z-10 h-full w-2/3 text-white/15" />
          <div className="absolute inset-0 -z-10 bg-cover bg-[center_65%]" style={{ backgroundImage: "url(/photos/dubai-skyline-hero.webp)" }} />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/80 to-[#b4530a]/30" />
          <h2 className="text-3xl font-extrabold tracking-tight">Start your business in Dubai</h2>
          <p className="mt-2 text-white/85">Trade licence • Approvals • Visas • Office and Ejari</p>
          <Link href="/business-setup/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white hover:bg-accent-dark">See business setup services <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <Eyebrow>About {site.name}</Eyebrow>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">A Dubai document services team since {site.foundingYear}</h2>
          <p className="mt-4 text-muted">{site.name} is a Dubai-based one-stop document processing company. We handle PRO services such as trade licence renewal, visa applications and labour department procedures, along with company setup and legal translation.</p>
          <Link href="/about-us/" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand">More about us <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
        <dl className="grid grid-cols-3 gap-4 text-center">
          {[[site.experience, "years of experience"], [String(countries.length), "countries we help with visas for"], ["4", "cities served: Dubai, Abu Dhabi, Sharjah, Al Ain"]].map(([n, t]) => (
            <div key={t} className="rounded-xl border border-line bg-mist px-3 py-7"><dt className="text-4xl font-extrabold text-brand">{n}</dt><dd className="mt-2 text-xs font-medium text-muted">{t}</dd></div>
          ))}
        </dl>
      </section>

      <section className="container-x pb-16">
        <div className="flex items-end justify-between gap-4">
          <div><Eyebrow>Guides and news</Eyebrow><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">Latest articles</h2></div>
          <Link href="/blog/" className="flex items-center gap-1 text-sm font-semibold text-brand">View all articles <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{posts.slice(0, 4).map((p) => <PostCard key={p.path} post={p} />)}</div>
      </section>

      <EnquirySection />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url + "/", publisher: { "@id": site.url + "/#organization" } }} />
    </>
  );
}
