# Put daily-drop in your own repo

Two minutes, no code.

**1. Add one file.** In your repo create `.github/workflows/drop.yml` and paste this:

```yaml
name: daily drop

on:
  schedule:
    - cron: "0 9 * * *"      # every day at 09:00 UTC
  workflow_dispatch:

jobs:
  drop:
    uses: obsidianepoxy/daily-drop/.github/workflows/drop.yml@main
    permissions:
      contents: write
```

**2. Turn on Pages.** Settings → Pages → Source: *Deploy from a branch* → `main` → `/ (root)` → Save.
That is the site. Your gallery is at `https://<you>.github.io/<repo>/`.

**3. Run it.** Actions → *daily drop* → *Run workflow*. A minute later there is a drop in your repo.

That is the whole thing. It runs in **catalogue** mode: it copies the next drop from our
collection into your repo — no key, no cost, nothing to sign up for.

A live example of exactly this setup: <https://obsidianepoxy.github.io/drop-kit-test/>

---

## Want original drops instead?

**forge** mode asks a model to write a brand-new drop for your repo, following the same rules
(`SPEC.md`).

1. Get an API key from any OpenAI-compatible provider.
2. Settings → Secrets and variables → Actions → New repository secret → name it **`DROP_API_KEY`**.
3. In your `drop.yml`, add `with: mode: forge` (and a model if you like):

```yaml
jobs:
  drop:
    uses: obsidianepoxy/daily-drop/.github/workflows/drop.yml@main
    with:
      mode: forge
      model: gpt-4o-mini          # or any model your provider offers
      api-url: https://api.openai.com/v1
    permissions:
      contents: write
```

Without the secret, forge mode stops with a message telling you exactly that — nothing breaks.

---

## What it will and won't do

- **One drop per run.** Run it twice and you get two drops; the schedule decides the pace.
- **Never repeats.** It reads your `drops.json` and skips anything already there; forge mode is
  told which slugs, themes and fonts you have used.
- **Safe to re-run.** If nothing new can be made it prints a line and stops — no failed runs,
  no empty commits.
- **It can't hang.** The job times out at 10 minutes, and two runs never overlap.
- **The only thing it commits** is `drops/`, `drops.json` and (first time only) `index.html`.

## Files it creates in your repo

```
drops/<slug>/index.html   the drop itself — one self-contained page
drops.json                the list the gallery reads
index.html                the gallery, created from our template on the first run
```

## The rules every drop follows

See [`SPEC.md`](SPEC.md): one file, Google Fonts only, its own look, a real job, an easter egg,
phone + keyboard, zero console errors.

## If something goes wrong

| what you see | what to do |
| --- | --- |
| `403` or `permission denied` on the push | the workflow needs `permissions: contents: write` — copy the `jobs:` block above exactly |
| "every drop in the catalogue is already in this repo" | switch to forge mode, or wait for new drops |
| "forge mode needs a model key" | add the `DROP_API_KEY` secret, or set `mode: catalogue` |
| "the model did not produce a valid drop" | nothing was written — just run it again |
| the site is blank | Settings → Pages → Source must be `main` / `/ (root)` |
| two runs at once | impossible — the job has a concurrency group and a 10-minute timeout |

Everything it writes is in `drops/`, `drops.json` and (first run only) `index.html`. Delete those
three and the repo is clean again.
