// Checks the listings before they are published.
// Usage: node tools/check.mjs index.html [previous.html]
import { readFileSync } from "node:fs";
import vm from "node:vm";
const [file, before] = process.argv.slice(2);
const BLOCK = /const UPDATED = "([^"]*)";\nconst SHOWS = (\[[\s\S]*?\n\]);/;
const ART = /\nconst ART=\{[\s\S]*?\n\};/;
const load = f => {
  const html = readFileSync(f, "utf8"), m = html.match(BLOCK);
  if (!m || !ART.test(html)) throw new Error(`${f}: listings or drawings not found`);
  return { html, updated: m[1], shows: JSON.parse(vm.runInNewContext(`JSON.stringify(${m[2]})`)),
    art: new Set([...html.match(ART)[0].matchAll(/^  (\w+):\(\)=>/gm)].map(x => x[1])),
    rest: html.replace(BLOCK, "").replace(ART, "") };
};
const bad = [], now = load(file);
const realDate = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
const known = new Set(["kind", "n", "date", "time", "title", "net", "art", "about", "who", "big"]), seen = new Set();
for (const s of now.shows) {
  const at = `${s.date} ${s.title}`, no = m => bad.push(`${at}: ${m}`);
  if (!["new", "season", "special"].includes(s.kind)) no("bad kind");
  if (!realDate(s.date)) no("bad date");
  if (s.time !== "" && s.time !== "tba" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)) no("bad time");
  if (!s.title || !s.net) no("missing title or network");
  if (s.kind === "season" && !(Number.isInteger(s.n) && s.n > 1)) no("bad season number");
  if (s.kind === "new" && !s.about) no("new show without a description");
  if ((s.kind === "new" || s.big) && !s.art) no("needs a drawing");
  if (s.art && !now.art.has(s.art)) no(`no drawing named ${s.art}`);
  for (const k of Object.keys(s)) if (!known.has(k)) no(`unknown field ${k}`);
  if (seen.has(at)) no("listed twice"); seen.add(at);
}
if (!realDate(now.updated) || now.updated > today) bad.push("bad UPDATED date");
const ahead = now.shows.filter(s => s.date >= today).length;
if (ahead < 15) bad.push(`only ${ahead} upcoming listings`);
for (const m of now.html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
if (before) {
  const old = load(before);
  if (old.rest !== now.rest) bad.push("something outside the listings and drawings changed");
  const was = old.shows.filter(s => s.date >= today).length;
  if (ahead < was * 0.7) bad.push(`upcoming listings fell from ${was} to ${ahead}`);
}
console.log(bad.length ? bad.join("\n") : `OK: ${ahead} upcoming listings, updated ${now.updated}`);
process.exit(bad.length ? 1 : 0);
