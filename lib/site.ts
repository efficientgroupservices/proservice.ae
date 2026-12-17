// One place for every company fact. Change a value here and it changes everywhere.
export const site = {
  name: "ProService.ae",
  url: "https://proservice.ae",
  titleSuffix: " - Pro Services in Dubai",
  tagline: "PRO services, business setup and visa services in Dubai",
  foundingYear: 2010,
  experience: "15+",
  phones: [
    { display: "+971 52 908 6662", tel: "+971529086662" },
    { display: "+971 55 158 8869", tel: "+971551588869" },
  ],
  whatsapp: "971529086662",
  email: "info@proservice.ae",
  address: { building: "Sharjah Islamic Building", office: "Office No. 209", area: "Al Qusais 2", landmark: "Near Al Tawar Center", city: "Dubai", country: "United Arab Emirates" },
  hours: "Monday to Saturday, 9:00 am to 6:00 pm",
  opens: "09:00",
  closes: "18:00",
  // Google Analytics 4 measurement ID (property "proservice.ae", account "Pro Services in Dubai").
  gaId: "G-0J92GLBZKP",
};

// Default picture shown when a page is shared on WhatsApp, Facebook or LinkedIn (public/og-default.jpg, 1200x630).
export const shareImage = { url: "/og-default.jpg", width: 1200, height: 630, alt: "ProService.ae - PRO services, business setup and visas in Dubai since 2010" };

export const streetAddress = `${site.address.building}, ${site.address.office}, ${site.address.area}, ${site.address.landmark}`;
export const addressLine = `${streetAddress}, ${site.address.city}, UAE`;

export function waLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
