// Opens every old URL on the new build and reports: identical / changed on purpose / redirected / problem.
// Usage:  npm run build && npx serve@latest out -l 3000   (in one terminal)
//         npm run check-urls                               (in another)
// The 11 redirects are served as instant meta-refresh pages (scripts/postbuild-static.mjs) unless the host adds 301 rules.
// Optional: BASE=http://localhost:3000 node scripts/check-urls.mjs
import fs from "node:fs";
const BASE = (process.env.BASE || "http://localhost:3000").replace(/\/$/, "");
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const read = (p) => fs.readFileSync(root + p, "utf8");
const old = JSON.parse(read("data/seo-live.json"));
const redirects = Object.fromEntries(JSON.parse(read("data/redirects.json")).map((r) => [r.from, r.to]));
// planned changes: path|field -> new value
const planned = new Map();
{
  const rows = []; let row = [], cell = "", q = false; const text = read("reports/seo-changes.csv");
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (c !== "\r") cell += c; }
  for (const r of rows.slice(1)) if (r.length >= 4) planned.set(r[0] + "|" + r[1], r[3]);
}
const dec = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const pick = (html, re) => { const m = html.match(re); return m ? dec(m[1]) : ""; };
const results = [];
for (const o of old) {
  const p = o.path; const r = { path: p, status: "", note: "" };
  try {
    const res = await fetch(BASE + encodeURI(p), { redirect: "manual" });
    if (redirects[p]) {
      const loc = (res.headers.get("location") || "").replace(BASE, "");
      const t = await fetch(BASE + redirects[p], { redirect: "manual" });
      const body = res.status === 200 ? await res.text() : "";
      const meta = body.includes(`http-equiv="refresh" content="0; url=${redirects[p]}"`) && body.includes(`rel="canonical" href="https://proservice.ae${redirects[p]}"`);
      if (res.status === 301 && loc === redirects[p] && t.status === 200) { r.status = "redirected"; r.note = "301 -> " + redirects[p]; }
      else if (meta && t.status === 200) { r.status = "redirected"; r.note = "instant meta refresh + canonical -> " + redirects[p]; }
      else { r.status = "problem"; r.note = `expected 301 to ${redirects[p]}, got ${res.status} ${loc} (target ${t.status})`; }
    } else if (res.status !== 200) { r.status = "problem"; r.note = "HTTP " + res.status + " " + (res.headers.get("location") || ""); }
    else {
      const html = await res.text();
      const title = pick(html, /<title>([^<]*)<\/title>/i);
      const desc = pick(html, /<meta name="description" content="([^"]*)"/i);
      const canon = pick(html, /<link rel="canonical" href="([^"]*)"/i);
      const nDesc = (html.match(/<meta name="description"/gi) || []).length, nH1 = (html.match(/<h1[\s>]/gi) || []).length;
      const wantT = planned.get(p + "|title") ?? o.title, wantD = planned.get(p + "|description") ?? o.description;
      const wantC = p === "/multiple-visa/" ? "https://proservice.ae/multiple-visa-2/" : p === "/brazil-visa/" ? "https://proservice.ae/brazil/" : o.canonical;
      const bad = [];
      if (title !== dec(wantT)) bad.push(`title is "${title}" but should be "${wantT}"`);
      if (desc !== dec(wantD)) bad.push(`description differs (got "${desc.slice(0, 60)}…")`);
      if (canon !== wantC) bad.push(`canonical is "${canon}" but should be "${wantC}"`);
      if (nDesc > 1) bad.push("more than one description tag");
      if (nH1 !== 1) bad.push(`${nH1} H1 headings (should be 1)`);
      if (/green apple|steelthemes|qetus|lorem ipsum/i.test(html)) bad.push("old company name or sample text still on page");
      if (bad.length) { r.status = "problem"; r.note = bad.join("; "); }
      else if (planned.has(p + "|title") || planned.has(p + "|description") || wantC !== o.canonical) { r.status = "changed on purpose"; r.note = [planned.has(p + "|title") && "title", planned.has(p + "|description") && "description", wantC !== o.canonical && "canonical"].filter(Boolean).join(" + ") + " (see reports/seo-changes.csv)"; }
      else r.status = "identical";
    }
    // the address without the trailing slash must lead to the one with it
    if (p !== "/" && r.status !== "problem") { const ns = await fetch(BASE + encodeURI(p.replace(/\/$/, "")), { redirect: "manual" }); const loc = (ns.headers.get("location") || "").replace(BASE, ""); if (!(ns.status >= 301 && ns.status <= 308 && (loc === p || loc === redirects[p]))) { r.status = "problem"; r.note = `no-slash version gives ${ns.status} ${loc}`; } }
  } catch (e) { r.status = "problem"; r.note = String(e); }
  results.push(r);
}
const extra = [];
for (const [p, type] of [["/sitemap.xml", "xml"], ["/robots.txt", "text/plain"], ["/llms.txt", "text/plain"], ["/feed/", "rss"], ["/this-page-does-not-exist/", "404"]]) {
  const res = await fetch(BASE + p, { redirect: "manual" }); const ct = res.headers.get("content-type") || ""; const txt = type === "rss" && res.status === 200 ? await res.text() : "";
  const ok = type === "404" ? res.status === 404 : res.status === 200 && (ct.includes(type) || (type === "rss" && txt.startsWith("<?xml") && txt.includes("<rss")));
  extra.push({ path: p, status: ok ? "ok" : "problem", note: `HTTP ${res.status} ${res.headers.get("content-type") || ""}` });
}
const count = (s) => results.filter((r) => r.status === s).length;
const problems = [...results, ...extra].filter((r) => r.status === "problem");
const md = `# URL check\n\nChecked ${results.length} old URLs against ${BASE} on ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC.\n\n| Result | Count |\n|---|---|\n| identical | ${count("identical")} |\n| changed on purpose | ${count("changed on purpose")} |\n| redirected | ${count("redirected")} |\n| problem | ${problems.length} |\n\n## Extra files\n\n${extra.map((e) => `- ${e.path}: ${e.status} (${e.note})`).join("\n")}\n\n## Every URL\n\n| Path | Result | Note |\n|---|---|---|\n${results.map((r) => `| ${r.path} | ${r.status} | ${r.note.replace(/\|/g, "/")} |`).join("\n")}\n`;
fs.writeFileSync(root + "reports/url-check.md", md);
console.log(`identical: ${count("identical")}   changed on purpose: ${count("changed on purpose")}   redirected: ${count("redirected")}   problems: ${problems.length}`);
for (const p of problems) console.log("PROBLEM", p.path, "-", p.note);
console.log(problems.length === 0 ? "0 problems" : `${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
