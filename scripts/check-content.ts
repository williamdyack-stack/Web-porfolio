/**
 * Validates src/content/projects.ts against docs/design-brief.md and public/.
 * Run: npm run check:content
 */
import fs from "node:fs";
import path from "node:path";
import { indexLine, portrait, projects } from "../src/content/projects";
import type { Media } from "../src/content/types";

const root = path.resolve(import.meta.dirname, "..");
const errors: string[] = [];
const warn: string[] = [];

// Index table from docs/design-brief.md (authoritative).
const brief = fs.readFileSync(path.join(root, "docs/design-brief.md"), "utf8");
const table = [...brief.matchAll(/^\| (\d{3}) \| (\w+) \| (\(\d{3}\) [A-Z_0-9]+) \| \w+ \| \/projects\/([a-z-]+) \|$/gm)].map((m) => ({
  number: m[1],
  group: m[2],
  line: m[3],
  slug: m[4],
}));

if (table.length !== 11) errors.push(`brief index table: expected 11 rows, parsed ${table.length}`);
if (projects.length !== 11) errors.push(`projects: expected 11, got ${projects.length}`);

for (const row of table) {
  const p = projects.find((x) => x.number === row.number);
  if (!p) {
    errors.push(`${row.number}: missing`);
    continue;
  }
  if (p.slug !== row.slug) errors.push(`${row.number}: slug ${p.slug} ≠ brief ${row.slug}`);
  if (p.group !== row.group) errors.push(`${row.number}: group ${p.group} ≠ brief ${row.group}`);
  if (indexLine(p) !== row.line) errors.push(`${row.number}: index line "${indexLine(p)}" ≠ brief "${row.line}"`);
}
if (new Set(projects.map((p) => p.slug)).size !== projects.length) errors.push("duplicate slugs");

// Every media file exists.
const media: Media[] = [portrait];
for (const p of projects) {
  media.push(p.thumb);
  for (const s of p.sections)
    for (const it of s.items) {
      if (it.kind === "figure") media.push(it.media);
      if (it.kind === "row") media.push(...it.cells.filter((c): c is Media => c.kind !== "text"));
      if (it.kind === "grid") media.push(...it.media);
    }
  if (p.sections[0]?.header !== null) errors.push(`${p.slug}: first section must be the intro (header null)`);
  for (const s of p.sections) if (s.header && s.header !== s.header.toUpperCase()) errors.push(`${p.slug}: header not in CAPS: ${s.header}`);
}
const files = new Set<string>();
for (const m of media) {
  files.add(m.src);
  if (m.kind === "video") {
    files.add(m.poster);
    if (m.webm) files.add(m.webm);
  }
  if (!m.alt) warn.push(`${m.key}: empty alt`);
}
const missing = [...files].filter((f) => !fs.existsSync(path.join(root, "public", f)));
for (const f of missing) errors.push(`missing file: public${f}`);

console.log(`${projects.length} projects, ${media.length} media references, ${files.size} files checked`);
for (const w of warn) console.warn("warn:", w);
if (errors.length) {
  for (const e of errors) console.error("error:", e);
  process.exit(1);
}
console.log("content OK");
