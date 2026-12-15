# ProService.ae — Next.js rebuild

New Next.js website for https://proservice.ae, replacing the old WordPress site.
Rule number one: every old URL keeps working at exactly the same address.

## Run it on your PC

```
npm install
npm run dev          # open http://localhost:3000
```

## Check that no old URL is broken (run after every change)

```
npm run build                   # writes the finished site, as plain files, to the out folder
npx serve@latest out -l 3000    # leave this running
npm run check-urls              # in a second terminal
```

The result is saved in `reports/url-check.md`.

The site is built as plain files (a static export), so no program has to keep running on the host.
A plain file host does not send the 11 permanent redirects in `data/redirects.json`, and the RSS feed
is written as a file named `feed`, so `/feed/` (with the slash) does not open by itself. Both need
rules at the host; until those exist, the check lists them as problems.

## Where things are

| Path | What it is |
|---|---|
| `lib/site.ts` | Company name, phones, WhatsApp, address, founding year. Change here, changes everywhere |
| `app/globals.css` | Brand colours (top of the file) |
| `app/page.tsx` | Homepage |
| `app/[...slug]/page.tsx` | Every other page: services, country visas, blog posts, categories, tags |
| `content/site-content.json` | Cleaned-up page content (made by `npm run content`) |
| `data/old-urls.csv` | All 126 old URLs with the plan for each |
| `data/redirects.json` | The 11 permanent (301) redirects |
| `data/seo-live.json` | Title and description of every old URL as Google saw them on 14 Dec 2026 |
| `data/wp/` | Raw export from the WordPress database backup |
| `reports/seo-changes.csv` | Every title or description that was changed, and why |
| `reports/price-notes.csv` | Pages where the old site showed more than one price |
| `reports/cleanup-notes.md` | Sample boxes removed, pages that still need real content |
| `public/credits.md` | Photo credits |

The database backup itself is not stored here (it holds user accounts and e-mail addresses).
