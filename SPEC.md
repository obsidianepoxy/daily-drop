# The Daily Drop contract

A drop is **one self-contained HTML file** — the whole tool, its CSS and its JS in a single page.
Everything in the gallery follows these rules, and the runner checks them before it commits.

## The file

- Path: `drops/<slug>/index.html` — slug is lowercase with dashes (`tide-clock`, `ledger-lite`).
- One file. Inline `<style>` and `<script>`; no build step, no framework, no bundler.
- **The only external request allowed is Google Fonts** (`fonts.googleapis.com` /
  `fonts.gstatic.com`). No other CDN, no images from the web, no analytics, no fetch calls.
- It must work when opened from `file://`.
- Under 400 KB.

## The page

- **Its own look.** Every drop is a different site: its own palette, layout, type and mood.
  Never reuse the last drop's skeleton, accent colour or card grid.
- **A real Google Font.** Load a family (or two) from Google Fonts that fits the mood, put it in
  the `<head>`, and use it on `body`. System faces are the fallback, not the main face.
- **One job, done well.** A tool, calculator, converter, checker, planner, playground, a canvas
  toy, a small 3D game — something a person would use and be glad exists. No todo apps, no BMI
  calculators, no lorem ipsum.
- **An easter egg.** Every drop hides one — a key combo, a konami code, a click count, a secret
  word — hinted somewhere subtle, never in plain sight.
- **Quality bar:** usable on a 360 px phone and with the keyboard; handles empty, invalid and
  huge input; has a real empty state; shows its result on load; zero console errors.

## The entry

`drops.json` is an array, one object per drop, newest last:

```json
{
  "slug": "tide-clock",
  "title": "Tide Clock — when is the next high tide?",
  "blurb": "One sentence on what it does.",
  "category": "time",
  "theme": "harbour-chart",
  "date": "2026-12-30",
  "file": "drops/tide-clock/index.html",
  "fonts": ["Fraunces", "JetBrains Mono"]
}
```

`theme` and `fonts` are what keep the next drop from repeating this one — the runner reads them
back as a "do not repeat" list.
