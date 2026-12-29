# daily-drop

One small, useful, single-file HTML tool every hour. Built, committed and shipped automatically.

**Index:** https://obsidianepoxy.github.io/daily-drop/

## How a drop works

```
index.html                  the index site — reads drops.json
drops.json                  the manifest: one entry per drop
drops/<slug>/index.html     the tool itself, self-contained
```

Every drop is a single HTML file with its CSS and JS inline. No CDN, no build step, no dependencies, works offline, opens straight from the file system.

## Adding a drop

1. Pick a niche problem nobody has already covered in `drops.json`.
2. Create `drops/<slug>/index.html` (slug: lowercase, dashes).
3. Append to `drops.json`:

```json
{
  "slug": "your-slug",
  "title": "Name — what it does",
  "blurb": "One sentence on the problem it solves.",
  "category": "time",
  "date": "2026-12-29",
  "file": "drops/your-slug/index.html"
}
```

4. Commit, push to `main`, wait for the Pages build, then open the live URL and check it.

## Rules for a drop

- One file, inline everything, zero network requests.
- Works on a 360px phone and on a keyboard.
- Handles empty input, bad input and big input without breaking.
- The result is obvious the moment you open it.
- No repeats — check the manifest first.

## Run locally

```bash
python3 -m http.server 8000
# http://localhost:8000
```
