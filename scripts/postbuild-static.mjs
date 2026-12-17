// Runs after `next build` (static export to out/).
// A static host cannot send 301 redirects on its own, so for each old URL in data/redirects.json
// we write a small page that sends visitors and search engines to the new address at once
// (meta refresh with 0 seconds, which Google treats like a permanent redirect) and points its
// canonical at the target. If redirect rules are later added at the host, those take priority.
// It also moves the RSS feed to out/feed/index.html so the old WordPress address /feed/ answers.
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, copyFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
const SITE = "https://proservice.ae";
const redirects = JSON.parse(readFileSync("data/redirects.json", "utf8"));

for (const { from, to } of redirects) {
  const dir = join(OUT, from);
  mkdirSync(dir, { recursive: true });
  const url = SITE + to;
  writeFileSync(join(dir, "index.html"), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Moved to ${url}</title>
<meta http-equiv="refresh" content="0; url=${to}">
<link rel="canonical" href="${url}">
<meta name="robots" content="noindex, follow">
<script>location.replace(${JSON.stringify(to)});</script>
</head><body><p>This page has moved to <a href="${to}">${url}</a>.</p></body></html>
`);
}

// RSS: Next writes the route as a file named "feed"; serve it at /feed/ like WordPress did.
const feed = join(OUT, "feed");
if (existsSync(feed) && statSync(feed).isFile()) {
  const xml = readFileSync(feed);
  renameSync(feed, join(OUT, "feed.xml"));
  mkdirSync(feed, { recursive: true });
  writeFileSync(join(feed, "index.html"), xml);
  copyFileSync(join(OUT, "feed.xml"), join(feed, "index.xml"));
}
console.log(`postbuild: ${redirects.length} redirect pages written; feed served at /feed/`);
