"use client";
import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/track";
import { site } from "@/lib/site";

// Google Analytics 4. The ID is in lib/site.ts; NEXT_PUBLIC_GA_ID in DigitalOcean can override it.
// Counts WhatsApp and call clicks as events so enquiries can be measured.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || site.gaId;

export function Analytics() {
  useEffect(() => {
    if (!GA_ID) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.includes("wa.me/")) track("whatsapp_click", { link: "button" });
      else if (href.startsWith("tel:")) track("call_click");
      else if (href.startsWith("mailto:")) track("email_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
