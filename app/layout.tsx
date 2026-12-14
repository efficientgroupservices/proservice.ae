import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { site, addressLine } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Pro Services in Dubai" + site.titleSuffix,
  description: site.tagline,
  alternates: { types: { "application/rss+xml": "/feed/" } },
  openGraph: { siteName: site.name, type: "website", locale: "en_AE" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": site.url + "/#organization",
  name: site.name,
  url: site.url + "/",
  foundingDate: String(site.foundingYear),
  description: site.tagline,
  telephone: site.phones.map((p) => p.tel),
  email: site.email,
  address: { "@type": "PostalAddress", streetAddress: `${site.address.building}, ${site.address.area}`, addressLocality: site.address.city, addressCountry: "AE" },
  areaServed: ["Dubai", "Abu Dhabi", "Sharjah", "Al Ain"],
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "17:00" }],
  contactPoint: site.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.tel, contactType: "customer service", areaServed: "AE", availableLanguage: ["en", "ar"] })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <JsonLd data={organization} />
        <span hidden>{addressLine}</span>
      </body>
    </html>
  );
}
