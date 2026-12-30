#!/usr/bin/env node
/* daily-drop runner.
 *
 *   node tools/drop.mjs --mode catalogue --target .
 *   node tools/drop.mjs --mode forge     --target .   (needs DROP_API_KEY)
 *
 * catalogue — copy the next drop we already shipped into your repo. No key, no cost.
 * forge     — ask a model for an original drop that follows SPEC.md. Your key, your limits.
 *
 * Writes drops/<slug>/index.html, updates drops.json, creates index.html if it is missing.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TOOL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- args ---------- */

const argv = process.argv.slice(2);
const arg = (name, fallback = "") => {
  const i = argv.indexOf("--" + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const MODE = (arg("mode", process.env.DROP_MODE || "catalogue")).toLowerCase();
const TARGET = path.resolve(arg("target", "."));
const MODEL = arg("model", process.env.DROP_MODEL || "gpt-4o-mini");
const API_URL = (arg("api-url", process.env.DROP_API_URL || "https://api.openai.com/v1")).replace(/\/+$/, "");
const API_KEY = process.env.DROP_API_KEY || "";

const die = (msg) => { console.error("daily-drop: " + msg); process.exit(1); };
const say = (msg) => console.log("daily-drop: " + msg);

/* ---------- the repo we are writing into ---------- */

if (!fs.existsSync(TARGET)) die("target folder does not exist: " + TARGET);

const dropsFile = path.join(TARGET, "drops.json");
let drops = [];
if (fs.existsSync(dropsFile)) {
  try { drops = JSON.parse(fs.readFileSync(dropsFile, "utf8")); }
  catch { die("drops.json is not valid JSON — fix it or delete it and run again"); }
  if (!Array.isArray(drops)) die("drops.json must be a JSON array");
}

const usedSlugs = new Set(drops.map((d) => d.slug));
const usedThemes = drops.map((d) => d.theme).filter(Boolean);
const usedFonts = drops.flatMap((d) => (Array.isArray(d.fonts) ? d.fonts : []));

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/* ---------- helpers ---------- */

function ensureGallery() {
  const index = path.join(TARGET, "index.html");
  if (fs.existsSync(index)) return false;
  fs.copyFileSync(path.join(TOOL, "tools", "index.template.html"), index);
  return true;
}

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "drop";
}

/** What a drop must satisfy. Returns a list of problems (empty = fine). */
function validate(html) {
  const problems = [];
  if (!/<html[\s>]/i.test(html)) problems.push("no <html> element");
  if (html.length > 400_000) problems.push("the file is over 400 KB");
  if (!/fonts\.googleapis\.com/.test(html)) problems.push("no Google Fonts link in the page");

  const requests = [
    ...html.matchAll(/<script[^>]+src\s*=\s*["']([^"']+)["']/gi),
    ...html.matchAll(/<img[^>]+src\s*=\s*["']([^"']+)["']/gi),
    ...html.matchAll(/<link[^>]+href\s*=\s*["']([^"']+)["']/gi),
    ...html.matchAll(/@import\s+(?:url\()?["']?([^"');]+)/gi),
  ].map((m) => m[1]);

  const outside = requests.filter((u) => /^https?:\/\//i.test(u) && !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//i.test(u));
  if (outside.length) problems.push("requests something other than Google Fonts: " + outside.slice(0, 3).join(", "));
  if (/<iframe/i.test(html)) problems.push("has an <iframe>");
  return problems;
}

function writeDrop(entry, html) {
  const dir = path.join(TARGET, "drops", entry.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  drops.push(entry);
  fs.writeFileSync(dropsFile, JSON.stringify(drops, null, 2) + "\n");
  const madeIndex = ensureGallery();
  if (madeIndex) say("created index.html from the template");
}

function report(entry) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) fs.appendFileSync(out, `slug=${entry.slug}\ntitle=${entry.title.replace(/\n/g, " ")}\n`);
  say(`added "${entry.title}" -> drops/${entry.slug}/index.html`);
}

/* ---------- catalogue: reuse a drop we already made ---------- */

function catalogue() {
  const pool = JSON.parse(fs.readFileSync(path.join(TOOL, "drops.json"), "utf8"));
  const next = pool.find((d) => !usedSlugs.has(d.slug));
  if (!next) die("every drop in the catalogue is already in this repo — switch to --mode forge, or wait for new drops");
  const html = fs.readFileSync(path.join(TOOL, next.file), "utf8");
  const entry = { ...next, date: today, file: `drops/${next.slug}/index.html` };
  writeDrop(entry, html);
  report(entry);
}

/* ---------- forge: ask a model for a new drop ---------- */

function promptFor(seed) {
  const spec = fs.readFileSync(path.join(TOOL, "SPEC.md"), "utf8");
  const avoid = {
    slugs: [...usedSlugs].slice(-60),
    themes: [...new Set(usedThemes)].slice(-40),
    fonts: [...new Set(usedFonts)].slice(-40),
  };
  return [
    "You are writing one Daily Drop: a single self-contained HTML page.",
    "",
    spec,
    "",
    "Already used — do NOT repeat any of these slugs, themes or font families:",
    JSON.stringify(avoid, null, 1),
    "",
    "Reply with ONLY the HTML file. No explanation, no markdown fences.",
    `Today is ${today}. Random seed: ${seed}.`,
  ].join("\n");
}

async function callModel(seed) {
  if (!API_KEY) die("forge mode needs a model key — add the repo secret DROP_API_KEY, or use --mode catalogue");
  const res = await fetch(API_URL + "/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + API_KEY },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.9,
      max_tokens: 8000,
      messages: [{ role: "user", content: promptFor(seed) }],
    }),
  });
  if (!res.ok) throw new Error(`model returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  return (json.choices?.[0]?.message?.content || "").trim();
}

function clean(html) {
  return html.replace(/^```(?:html)?\s*/i, "").replace(/```\s*$/i, "").trim();
}

function meta(html) {
  const pick = (re) => (html.match(re)?.[1] || "").trim();
  return {
    title: pick(/<title[^>]*>([^<]+)<\/title>/i) || "Untitled drop",
    desc: pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i),
    fonts: [...html.matchAll(/family=([A-Za-z0-9+]+)/g)].map((m) => m[1].replace(/\+/g, " ")).slice(0, 3),
  };
}

async function forge() {
  const seed = Math.random().toString(36).slice(2, 8);
  let html = clean(await callModel(seed));
  let problems = validate(html);

  if (problems.length) {
    say("first try was not valid (" + problems.join("; ") + ") — asking once more");
    html = clean(await callModel(seed + "-2"));
    problems = validate(html);
  }
  if (problems.length) {
    say("the model did not produce a valid drop: " + problems.join("; "));
    say("nothing was written — the next run will try again.");
    process.exit(0);                       // a quiet skip, never a red run
  }

  const m = meta(html);
  const slug = slugify(m.title.split(/[—:|-]/)[0] || "drop");
  const entry = {
    slug,
    title: m.title,
    blurb: m.desc || "A new drop.",
    category: "drop",
    theme: "forge-" + seed,
    date: today,
    file: `drops/${slug}/index.html`,
    fonts: m.fonts,
  };
  writeDrop(entry, html);
  report(entry);
}

/* ---------- go ---------- */

if (MODE === "catalogue") catalogue();
else if (MODE === "forge") await forge();
else die(`unknown mode "${MODE}" — use --mode catalogue or --mode forge`);
