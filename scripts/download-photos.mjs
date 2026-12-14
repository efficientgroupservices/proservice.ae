// Downloads the site photos from Unsplash into public/photos/.  Run once:  npm run photos
// Both photos are under the Unsplash Licence (free to use). Credits are in public/credits.md.
import fs from "node:fs";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const photos = [
  { file: "dubai-skyline-hero.jpg", url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?fm=jpg&q=80&w=2400&fit=crop" },
  { file: "dubai-skyline-dusk.jpg", url: "https://images.unsplash.com/photo-1634007626524-f47fa37810a7?fm=jpg&q=80&w=1400&fit=crop" },
];
fs.mkdirSync(root + "public/photos", { recursive: true });
for (const p of photos) {
  if (fs.existsSync(root + "public/photos/" + p.file)) { console.log("already there", p.file); continue; }
  try {
    const res = await fetch(p.url);
    if (!res.ok) { console.log("could not download", p.file, res.status); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(root + "public/photos/" + p.file, buf);
    console.log("saved", p.file, Math.round(buf.length / 1024) + " KB");
  } catch (e) { console.log("could not download", p.file, "-", String(e.message || e), "(the site still works without it)"); }
}
