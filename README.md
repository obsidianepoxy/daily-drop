# daily-drop

A drop a day: twenty-four small, useful, single-file HTML tools. Built, committed and shipped automatically.

**Index:** https://obsidianepoxy.github.io/daily-drop/

**Run it in your own repo:** see [`USE.md`](USE.md) — one workflow file, no code.
The rules a drop follows are in [`SPEC.md`](SPEC.md); the runner is `tools/drop.mjs`.

## How a drop works

```
index.html                  the index site — reads drops.json
drops.json                  the manifest: one entry per drop
drops/<slug>/index.html     the tool itself, self-contained
```

Every drop is a single HTML file with its CSS and JS inline. No CDN, no build step, no dependencies, works offline, opens straight from the file system.

## Adding a drop

1. Pick a niche problem nobody has already covered in `drops.json`.
2. Roll a new look — never the same one twice. See the theme list below.
3. Create `drops/<slug>/index.html` (slug: lowercase, dashes).
4. Append to `drops.json`:

```json
{
  "slug": "your-slug",
  "title": "Name — what it does",
  "blurb": "One sentence on the problem it solves.",
  "category": "time",
  "theme": "comic-book",
  "date": "2026-12-29",
  "file": "drops/your-slug/index.html"
}
```

5. Restyle `index.html` to match the mood, keeping the contract: reads `drops.json`, lists every drop, has a search box, no console errors.

4. Commit, push to `main`, wait for the Pages build, then open the live URL and check it.

## Looks

No two drops wear the same skin. Pick one, different from every `theme` already in `drops.json`:

comic-book · advanced-minimal · scientific-instrument · goofy-toy · brutalist · editorial-print ·
neon-arcade · paper-sketch · retro-OS · zen-calm — or invent a new one.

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
