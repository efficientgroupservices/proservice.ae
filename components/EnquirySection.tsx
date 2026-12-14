import { EnquiryForm } from "./EnquiryForm";
import { Icon } from "./Icons";
import { site, addressLine } from "@/lib/site";

export function EnquirySection({ topic }: { topic?: string }) {
  return (
    <section id="enquiry" className="bg-mist py-16">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">Send an enquiry</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">Tell us what you need</h2>
          <p className="mt-3 max-w-md text-muted">Our team replies on WhatsApp during office hours with the documents required and the next steps.</p>
          <ul className="mt-6 space-y-3 text-sm text-ink">
            {site.phones.map((p) => <li key={p.tel} className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand shadow-sm"><Icon name="phone" className="h-4 w-4" /></span><a href={`tel:${p.tel}`} className="font-semibold">{p.display}</a></li>)}
            <li className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand shadow-sm"><Icon name="pin" className="h-4 w-4" /></span>{addressLine}</li>
            <li className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand shadow-sm"><Icon name="clock" className="h-4 w-4" /></span>{site.hours}</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8"><EnquiryForm topic={topic} /></div>
      </div>
    </section>
  );
}
