// Downloads the site photos from Unsplash into public/photos/ as small WebP files.
// Runs automatically after "npm install". To run it by hand:  npm run photos
// All photos are under the Unsplash Licence (free to use). Credits are in public/credits.md.
import fs from "node:fs";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const u = (id, w, q = 70) => `https://images.unsplash.com/${id}?fm=webp&q=${q}&w=${w}&fit=crop`;
const photos = [
  { file: "dubai-skyline-hero.webp", url: u("photo-1512453979798-5ea266f8880c", 1920) },
  { file: "dubai-skyline-hero-800.webp", url: u("photo-1512453979798-5ea266f8880c", 800, 65) },
  { file: "dubai-skyline-dusk.webp", url: u("photo-1634007626524-f47fa37810a7", 1000) },
  { file: "dest-schengen.webp", url: u("photo-1502602898657-3e91760cbb34", 640) },
  { file: "dest-uk.webp", url: u("photo-1486299267070-83823f5448dd", 640) },
  { file: "dest-usa.webp", url: u("photo-1496588152823-86ff7695e68f", 640) },
  { file: "dest-canada.webp", url: u("photo-1559869824-929df9dab35e", 640) },
  { file: "dest-turkey.webp", url: u("photo-1763965368246-5e89755e4455", 640) },
];
const posts = JSON.parse(fs.readFileSync(root + "content/post-photos.json", "utf8"));
for (const [slug, p] of Object.entries(posts)) photos.push({ file: `post-${slug.slice(0, 60)}.webp`, url: u(`photo-${p.id}`, 640, 65) });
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
