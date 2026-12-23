import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icons";
import { Skyline } from "@/components/Skyline";
import { Blocks } from "@/components/Blocks";
import { EnquirySection } from "@/components/EnquirySection";
import { PostCard, formatDate } from "@/components/PostCard";
import { JsonLd } from "@/components/JsonLd";
import { archiveByPath, archives, groupOf, label, pageByPath, pages, postByPath, posts, regions, type Archive, type Page, type Post } from "@/lib/content";
import { site, waLink, addressLine, shareImage } from "@/lib/site";

export const dynamicParams = false; // only the addresses listed below exist; anything else is a 404
type Props = { params: Promise<{ slug: string[] }> };
const toPath = (slug: string[]) => "/" + slug.join("/") + "/";

export function generateStaticParams() {
  return [...pages.filter((p) => p.path !== "/"), ...posts, ...archives].map((x) => ({ slug: x.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).slug);
  const x = pageByPath.get(path) ?? postByPath.get(path) ?? archiveByPath.get(path);
  if (!x) return {};
  const canonical = "canonical" in x ? x.canonical : x.path;
  const isPost = postByPath.has(path);
  return {
    title: x.title, description: x.description || undefined, alternates: { canonical },
    openGraph: { title: x.title, description: x.description || undefined, url: canonical, type: isPost ? "article" : "website", images: [shareImage] },
  };
}

function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-white/70">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((c, i) => <li key={i} className="flex items-center gap-1.5">{i > 0 && <span aria-hidden="true">/</span>}{c.href ? <Link href={c.href} className="hover:text-white">{c.name}</Link> : <span className="text-white">{c.name}</span>}</li>)}
        </ol>
      </nav>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, ...(c.href ? { item: site.url + c.href } : {}) })) }} />
    </>
  );
}

function PlainHero({ title, summary, crumbs }: { title: string; summary?: string; crumbs: { name: string; href?: string }[] }) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#061a30] via-navy to-[#12508f] text-white">
      <Skyline className="absolute inset-x-0 bottom-0 -z-10 h-full w-full text-[#6fb1ff]/15" />
      <div className="container-x py-12 lg:py-16"><Crumbs items={crumbs} /><h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-tight">{title}</h1>{summary && <p className="mt-4 max-w-2xl text-lg text-white/85">{summary}</p>}</div>
    </section>
  );
}

function ContactCard({ page }: { page: Page }) {
  const msg = `Hello ${site.name}, I would like to ask about: ${page.h1}.`;
  return (
    <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-ink shadow-2xl">
      <p className="text-xs font-bold uppercase tracking-widest text-brand">Price and time</p>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-mist p-3"><dt className="text-xs text-muted">Price</dt><dd className="mt-0.5 font-bold text-navy">{page.price ? `From ${page.price.toLocaleString("en")} AED` : "Ask for a quote"}</dd></div>
        <div className="rounded-lg bg-mist p-3"><dt className="text-xs text-muted">Processing time</dt><dd className="mt-0.5 font-bold text-navy">{page.time ?? "Depends on your case"}</dd></div>
      </dl>
      <a href={waLink(msg)} target="_blank" rel="noopener" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-white hover:bg-accent-dark"><Icon name="chat" className="h-4 w-4" />Ask on WhatsApp</a>
      <ul className="mt-4 space-y-2 text-sm">{site.phones.map((p) => <li key={p.tel}><a href={`tel:${p.tel}`} className="flex items-center gap-2 font-semibold text-navy"><Icon name="phone" className="h-4 w-4 text-brand" />{p.display}</a></li>)}</ul>
    </div>
  );
}

function ServicePage({ page }: { page: Page }) {
  const group = groupOf(page.path);
  const seen = new Set([page.h1]);
  const related = group.paths.filter((p) => { const x = pageByPath.get(p); if (!x || p === page.path || seen.has(x.h1)) return false; seen.add(x.h1); return true; }).slice(0, 6);
  const isCountry = page.kind === "country";
  const parent = isCountry ? { name: "Visas for other countries", href: "/international-visa-services/" } : group.href !== page.path && group.paths.includes(page.path) ? { name: group.title, href: group.href } : null;
  const summaryText = page.summary?.replace(/<[^>]+>/g, "") ?? "";
  const guides = posts.filter((p) => p.html.includes(`href="${page.path}"`)).slice(0, 3);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#061a30] via-navy to-[#12508f] text-white">
        <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-16">
          <div>
            <Crumbs items={[...(parent ? [parent] : []), { name: page.h1 }]} />
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-tight">{page.h1}</h1>
            {page.summary && <p className="mt-4 max-w-xl text-lg text-white/85" dangerouslySetInnerHTML={{ __html: page.summary }} />}
            <a href="#enquiry" className="mt-7 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white hover:bg-accent-dark">Send an enquiry <Icon name="arrow" className="h-4 w-4" /></a>
          </div>
          <div className="relative flex min-h-[300px] items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#1b63b8] to-[#0b2f57] p-5 sm:justify-end">
            <Skyline className="absolute inset-0 h-full w-full text-[#a9d1ff]/35" />
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/photos/dubai-skyline-dusk.webp)" }} />
            <div className="relative"><ContactCard page={page} /></div>
          </div>
        </div>
      </section>

      {page.sections.length > 0 && (
        <section className="bg-mist py-14">
          <div className="container-x grid gap-5 md:grid-cols-2">
            {page.sections.map((s, i) => (
              <article key={i} className={`min-w-0 break-words rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-7 ${page.sections.length % 2 === 1 && i === page.sections.length - 1 ? "md:col-span-2" : ""}`}>
                <h2 className="mb-4 text-xl font-bold tracking-tight text-navy">{s.heading}</h2>
                <Blocks blocks={s.blocks} />
              </article>
            ))}
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className="container-x pt-14">
          <h2 className="text-2xl font-extrabold tracking-tight text-navy">Guides on this topic</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {guides.map((g) => <li key={g.path}><Link href={g.path} className="block h-full rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand"><span className="block font-semibold text-navy">{g.name}</span><span className="mt-2 block text-sm text-muted">{g.excerpt}</span></Link></li>)}
          </ul>
        </section>
      )}
      {related.length > 0 && (
        <section className="container-x py-14">
          <div className="flex items-end justify-between gap-4"><h2 className="text-2xl font-extrabold tracking-tight text-navy">Related services</h2><Link href={group.href} className="flex items-center gap-1 text-sm font-semibold text-brand">View all <Icon name="arrow" className="h-4 w-4" /></Link></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => <Link key={p} href={p} className="flex items-center justify-between rounded-xl border border-line bg-white px-5 py-4 font-semibold text-navy shadow-sm transition hover:border-brand hover:text-brand">{pageByPath.get(p)!.h1}<Icon name="arrow" className="h-4 w-4" /></Link>)}
          </div>
        </section>
      )}
      <EnquirySection topic={page.h1} />
      {page.path === "/faqs/" && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: page.sections.map((s) => ({ "@type": "Question", name: s.heading, acceptedAnswer: { "@type": "Answer", text: s.blocks.map((b) => (b.t === "p" ? b.html.replace(/<[^>]+>/g, "") : "")).join(" ").trim() } })) }} />}
      {page.path !== "/faqs/" && <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: page.h1, description: page.description || summaryText, url: site.url + page.path, provider: { "@id": site.url + "/#organization" }, areaServed: { "@type": "Country", name: "United Arab Emirates" }, ...(page.price ? { offers: { "@type": "Offer", priceCurrency: "AED", priceSpecification: { "@type": "PriceSpecification", minPrice: page.price, priceCurrency: "AED" } } } : {}) }} />}
    </>
  );
}

function CountriesIndex({ page }: { page: Page }) {
  return (
    <>
      <PlainHero title={page.h1} summary={page.summary || "Travel visa applications prepared and submitted from Dubai. Choose a country to see the documents required."} crumbs={[{ name: page.h1 }]} />
      <section className="bg-mist py-14"><div className="container-x grid gap-5 md:grid-cols-2">
        {regions.map((r) => (
          <article key={r.name} className="min-w-0 break-words rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-7">
            <h2 className="mb-4 text-xl font-bold text-navy">{r.name}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.95rem]">{r.pages.map((p) => <li key={p.path}><Link href={p.path} className="flex items-center gap-2 text-ink hover:text-brand"><Icon name="arrow" className="h-3.5 w-3.5 text-brand" />{p.h1}</Link></li>)}</ul>
          </article>
        ))}
      </div></section>
      {page.sections.length > 0 && (
        <section className="container-x py-14"><div className="grid gap-5 md:grid-cols-2">
          {page.sections.map((x, i) => (
            <article key={i} className={`min-w-0 break-words rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-7 ${page.sections.length % 2 === 1 && i === page.sections.length - 1 ? "md:col-span-2" : ""}`}>
              <h2 className="mb-4 text-xl font-bold tracking-tight text-navy">{x.heading}</h2>
              <Blocks blocks={x.blocks} />
            </article>
          ))}
        </div></section>
      )}
      <EnquirySection topic="Visa for another country" />
    </>
  );
}

function ContactPage({ page }: { page: Page }) {
  const rows: [string, string, React.ReactNode][] = [
    ["pin", "Office address", addressLine],
    ["phone", "Phone and WhatsApp", <span key="p" className="grid">{site.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`} className="hover:text-brand">{p.display}</a>)}</span>],
    ["mail", "Email", <a key="m" href={`mailto:${site.email}`} className="hover:text-brand">{site.email}</a>],
    ["clock", "Office hours", site.hours],
  ];
  return (
    <>
      <PlainHero title="Contact ProService.ae" summary="Send a message on WhatsApp, call us, or visit our office in Al Qusais, Dubai." crumbs={[{ name: page.name }]} />
      <section className="bg-mist py-14"><div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(([ic, t, v]) => <article key={t} className="rounded-2xl border border-line bg-white p-6 shadow-sm"><Icon name={ic} className="h-7 w-7 text-brand" /><h2 className="mt-3 font-bold text-navy">{t}</h2><div className="mt-1.5 text-sm text-ink">{v}</div></article>)}
      </div></section>
      <EnquirySection />
    </>
  );
}

function PostList({ title, summary, list, crumbs }: { title: string; summary: string; list: Post[]; crumbs: { name: string; href?: string }[] }) {
  return (
    <>
      <PlainHero title={title} summary={summary} crumbs={crumbs} />
      <section className="bg-mist py-14"><div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PostCard key={p.path} post={p} />)}</div></section>
      <EnquirySection />
    </>
  );
}

function PostPage({ post }: { post: Post }) {
  const more = posts.filter((p) => p.path !== post.path).slice(0, 3);
  return (
    <>
      <PlainHero title={post.name} crumbs={[{ name: "Blog", href: "/blog/" }, { name: post.name }]} />
      <article className="container-x grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <p className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted"><span className="flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4" />Published <time dateTime={post.date}>{formatDate(post.date)}</time></span>{post.modified !== post.date && <span>Updated <time dateTime={post.modified}>{formatDate(post.modified)}</time></span>}{post.categories.map((c) => <Link key={c.slug} href={`/category/${c.slug}/`} className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-brand">{c.name}</Link>)}</p>
          <div className="prose-post max-w-3xl" dangerouslySetInnerHTML={{ __html: post.html }} />
          {post.tags.length > 0 && <p className="mt-8 flex flex-wrap gap-2 text-sm">{post.tags.map((t) => <Link key={t.slug} href={`/tag/${t.slug}/`} className="rounded-full border border-line px-3 py-1 text-muted hover:border-brand hover:text-brand">#{t.name}</Link>)}</p>}
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line bg-mist p-6"><h2 className="font-bold text-navy">Need help with this?</h2><p className="mt-2 text-sm text-muted">Ask our team on WhatsApp and get clear next steps.</p><a href={waLink(`Hello ${site.name}, I read your article "${post.name}" and have a question.`)} target="_blank" rel="noopener" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-white hover:bg-accent-dark"><Icon name="chat" className="h-4 w-4" />Ask on WhatsApp</a><ul className="mt-4 space-y-2 text-sm">{site.phones.map((p) => <li key={p.tel}><a href={`tel:${p.tel}`} className="flex items-center gap-2 font-semibold text-navy"><Icon name="phone" className="h-4 w-4 text-brand" />{p.display}</a></li>)}</ul></div>
          <div className="rounded-2xl border border-line p-6"><h2 className="font-bold text-navy">More articles</h2><ul className="mt-3 space-y-3 text-sm">{more.map((p) => <li key={p.path}><Link href={p.path} className="font-medium text-ink hover:text-brand">{p.name}</Link></li>)}</ul></div>
        </aside>
      </article>
      <EnquirySection />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.name, description: post.description, datePublished: post.date, dateModified: post.modified, mainEntityOfPage: site.url + post.path, author: { "@id": site.url + "/#organization" }, publisher: { "@id": site.url + "/#organization" } }} />
    </>
  );
}

export default async function CatchAll({ params }: Props) {
  const path = toPath((await params).slug);
  const post = postByPath.get(path);
  if (post) return <PostPage post={post} />;
  const arch: Archive | undefined = archiveByPath.get(path);
  if (arch) return <PostList title={`${arch.type === "category" ? "Category" : "Tag"}: ${arch.name}`} summary={`Articles filed under ${arch.name}.`} list={arch.posts.map((p) => postByPath.get(p)!)} crumbs={[{ name: "Blog", href: "/blog/" }, { name: arch.name }]} />;
  const page = pageByPath.get(path);
  if (!page) notFound();
  if (path === "/blog/") return <PostList title="Blog" summary="Guides and news about visas, business setup and PRO services in the UAE." list={posts} crumbs={[{ name: "Blog" }]} />;
  if (path === "/international-visa-services/") return <CountriesIndex page={page} />;
  if (path === "/contact/") return <ContactPage page={page} />;
  if (path === "/multiple-visa/") return <ServicePage page={{ ...pageByPath.get("/multiple-visa-2/")!, path, canonical: "/multiple-visa-2/" }} />;
  return <ServicePage page={page} />;
}
