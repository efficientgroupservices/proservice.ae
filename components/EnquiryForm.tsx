"use client";
import { useState } from "react";
import { site } from "@/lib/site";
import { track } from "@/lib/track";

const SERVICES = ["PRO services", "Business setup / trade licence", "UAE visa", "Visa for another country", "Ejari / VAT / insurance", "Something else"];

// Nothing is sent to a server. The form only opens WhatsApp with the message filled in.
export function EnquiryForm({ topic, compact = false }: { topic?: string; compact?: boolean }) {
  const [name, setName] = useState("");
  const [service, setService] = useState(topic ?? SERVICES[0]);
  const [msg, setMsg] = useState("");
  const options = topic && !SERVICES.includes(topic) ? [topic, ...SERVICES] : SERVICES;
  function send(e: React.FormEvent) {
    e.preventDefault();
    const text = `Hello ${site.name},\nMy name is ${name || "-"}.\nI need help with: ${service}.\n${msg ? "Details: " + msg : ""}`.trim();
    track("whatsapp_click", { link: "enquiry_form", service });
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }
  const field = "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
  return (
    <form onSubmit={send} className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
      <label className="grid gap-1.5 text-sm font-semibold text-navy">Your name
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" required />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-navy">Service you need
        <select className={field} value={service} onChange={(e) => setService(e.target.value)}>{options.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label className={`grid gap-1.5 text-sm font-semibold text-navy ${compact ? "" : "sm:col-span-2"}`}>Your message
        <textarea className={field} rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Tell us briefly what you need" />
      </label>
      <button type="submit" className={`rounded-lg bg-accent px-5 py-3.5 text-sm font-bold text-white hover:bg-accent-dark ${compact ? "" : "sm:col-span-2"}`}>Send on WhatsApp</button>
      <p className={`text-xs text-muted ${compact ? "" : "sm:col-span-2"}`}>This opens WhatsApp with your message ready to send. Or call {site.phones.map((p) => p.display).join(" or ")}.</p>
    </form>
  );
}
