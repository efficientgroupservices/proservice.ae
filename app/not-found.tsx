import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found - ProService.ae", robots: { index: false, follow: true } };
export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-brand">Page not found</p>
      <h1 className="mt-3 text-4xl font-extrabold text-navy">We could not find that page</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">The address may be wrong or the page may have moved.</p>
      <Link href="/" className="mt-8 inline-block rounded-lg bg-accent px-6 py-3 font-bold text-white">Go to the homepage</Link>
    </div>
  );
}
