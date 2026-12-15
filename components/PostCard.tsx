import Link from "next/link";
import type { Post } from "@/lib/content";
import { Icon } from "./Icons";
import postPhotos from "@/content/post-photos.json";

const photos = postPhotos as Record<string, { alt: string }>;

const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition hover:shadow-md">
      <div className="relative isolate h-44 overflow-hidden bg-gradient-to-br from-navy via-navy-2 to-brand">
        <Icon name="doc" className="absolute bottom-4 right-4 -z-20 h-10 w-10 text-white/25" />
        {photos[post.slug] && <span role="img" aria-label={photos[post.slug].alt} className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: `url(/photos/post-${post.slug.slice(0, 60)}.webp)` }} />}
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061a30]/40 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-navy/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{post.categories[0]?.name ?? "Article"}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs text-muted"><Icon name="clock" className="h-3.5 w-3.5" /><time dateTime={post.date}>{fmt(post.date)}</time></p>
        <h3 className="mt-2 text-[1.02rem] font-bold leading-snug text-navy"><Link href={post.path} className="hover:text-brand">{post.name}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
      </div>
    </article>
  );
}
export { fmt as formatDate };
