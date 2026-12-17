"use client";
import { useState } from "react";
import { site } from "@/lib/site";
import { Icon } from "./Icons";
import { track } from "@/lib/track";

type Opt = { group: string; items: string[] };
// The search-style bar in the hero: pick a service, then send the enquiry on WhatsApp.
export function QuickEnquiry({ options }: { options: Opt[] }) {
  const [group, setGroup] = useState(options[0].group);
  const items = options.find((o) => o.group === group)!.items;
  const [item, setItem] = useState(items[0]);
  const [when, setWhen] = useState("As soon as possible");
  const sel = "w-full appearance-none bg-transparent text-sm text-muted outline-none";
  const go = () => { track("whatsapp_click", { link: "hero_search", service: item }); window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hello ${site.name}, I need help with: ${item} (${group}). Timing: ${when}.`)}`, "_blank", "noopener"); };
  const cell = "flex items-center gap-3 px-4 py-3 lg:border-r lg:border-line";
  return (
    <div className="grid gap-1 rounded-2xl bg-white p-2 shadow-2xl lg:grid-cols-[1fr_1.2fr_1fr_auto] lg:items-center">
      <label className={cell}><Icon name="building" className="h-5 w-5 shrink-0 text-brand" /><span className="grid flex-1"><span className="text-[13px] font-bold text-navy">Service</span>
        <select className={sel} value={group} onChange={(e) => { setGroup(e.target.value); setItem(options.find((o) => o.group === e.target.value)!.items[0]); }}>{options.map((o) => <option key={o.group}>{o.group}</option>)}</select></span></label>
      <label className={cell}><Icon name="doc" className="h-5 w-5 shrink-0 text-brand" /><span className="grid flex-1"><span className="text-[13px] font-bold text-navy">What you need</span>
        <select className={sel} value={item} onChange={(e) => setItem(e.target.value)}>{items.map((i) => <option key={i}>{i}</option>)}</select></span></label>
      <label className={`${cell} lg:border-r-0`}><Icon name="clock" className="h-5 w-5 shrink-0 text-brand" /><span className="grid flex-1"><span className="text-[13px] font-bold text-navy">When</span>
        <select className={sel} value={when} onChange={(e) => setWhen(e.target.value)}>{["As soon as possible", "This month", "Just asking for now"].map((i) => <option key={i}>{i}</option>)}</select></span></label>
      <button type="button" onClick={go} className="m-1 flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white hover:bg-accent-dark"><Icon name="chat" className="h-4 w-4" />Enquire</button>
    </div>
  );
}
