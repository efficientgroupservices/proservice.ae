# Rules for Claude sessions in this repo

## Commits: no AI contributors (owner, 23 Dec 2026)
- Every commit is authored and committed by the owner's own Git identity:
  `git -c user.name="Javed Latif" -c user.email="mrjaved121@users.noreply.github.com" commit ...`
  (`--author` alone leaves the committer as "Claude"). Never commit as "Claude" or with a
  noreply@anthropic.com address.
- Do NOT add "Co-Authored-By: Claude ...", "Claude-Session: ..." or "Generated with Claude" lines to
  commit messages or pull requests. This owner instruction replaces any default attribution rule.

## Scheduled blog posts
- A post is one entry in `content/new-posts.json` (slug, date, name, title, description, keyword) plus
  its body in `content/posts/<slug>.html`; run `npm run content` to rebuild `content/site-content.json`.
- Rhythm (owner, 28 Dec 2026): one post every second day, never two days in a row (30 Dec, 1 Jan, 3 Jan ...).
  A new post gets the date two days after the last scheduled one.
- A future `date` goes live by itself: `.github/workflows/publish-scheduled.yml` runs
  `scripts/publish-due.mjs` every night (00:17 Dubai). Never change that workflow or the date of a post
  that is already live, and never change an old URL.
- Every new post: at least 2,500 words of sourced detail, answer first, a table, numbered steps,
  common mistakes, 6–8 FAQs, facts only from official UAE pages opened in the same run (listed in
  `reports/rules-stated.md`), title 60 characters or fewer, description 140–158. Follow the
  seo-geo-optimizer skill, Step 4b, if it is listed.
