import type { Block } from "@/lib/content";
import { Icon } from "./Icons";

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="rich space-y-3 text-[0.95rem] leading-relaxed text-[#2b3648]">
      {blocks.map((b, i) => {
        if (b.t === "p") return <p key={i} dir="auto" dangerouslySetInnerHTML={{ __html: b.html }} />;
        if (b.t === "ul") return (
          <ul key={i} className="space-y-2">
            {b.items.map((it, j) => <li key={j} className="flex gap-2.5"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><Icon name="check" className="h-3.5 w-3.5" /></span><span dir="auto" dangerouslySetInnerHTML={{ __html: it }} /></li>)}
          </ul>
        );
        if (b.t === "ol") return (
          <ol key={i} className="space-y-2.5">
            {b.items.map((it, j) => <li key={j} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">{j + 1}</span><span dir="auto" dangerouslySetInnerHTML={{ __html: it }} /></li>)}
          </ol>
        );
        return (
          <div key={i} className="overflow-x-auto"><table className="w-full text-sm"><tbody>{b.rows.map((r, j) => <tr key={j} className="border-b border-line">{r.map((c, k) => <td key={k} className="py-2 pr-3 align-top">{c}</td>)}</tr>)}</tbody></table></div>
        );
      })}
    </div>
  );
}
