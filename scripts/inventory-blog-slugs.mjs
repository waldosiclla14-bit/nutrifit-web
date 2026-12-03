#!/usr/bin/env node
/**
 * Read-only inventory of blog slugs from src/data/blog.ts.
 * Does not modify any file unless --out is provided explicitly.
 *
 * Usage:
 *   node scripts/inventory-blog-slugs.mjs
 *   node scripts/inventory-blog-slugs.mjs --out docs/blog-slugs.generated.md
 */
import fs from 'node:fs';

const src = fs.readFileSync('src/data/blog.ts', 'utf8');
const slugRe = /slug:\s*'([^']+)'/g;
const titleRe = /title:\s*'((?:\\'|[^'])*)'/g;
const dateRe = /date:\s*'([^']+)'/g;

const slugs = [...src.matchAll(slugRe)].map((m) => m[1]);
// Titles/dates appear in same order in this file; best-effort pairing by index.
const titles = [...src.matchAll(titleRe)].map((m) => m[1].replace(/\\'/g, "'"));
const dates = [...src.matchAll(dateRe)].map((m) => m[1]);

const rows = slugs.map((slug, i) => ({
  n: i + 1,
  slug,
  title: titles[i] ?? '',
  date: dates[i] ?? '',
}));

const lines = [
  '# Blog slugs (generado)',
  '',
  `Generado: ${new Date().toISOString()}`,
  `Total: ${rows.length}`,
  '',
  '| # | Slug | Fecha | Título |',
  '|---:|---|---|---|',
  ...rows.map((r) => `| ${r.n} | \`${r.slug}\` | ${r.date} | ${r.title.replace(/\|/g, '\\|')} |`),
  '',
];

const outIdx = process.argv.indexOf('--out');
if (outIdx >= 0 && process.argv[outIdx + 1]) {
  fs.writeFileSync(process.argv[outIdx + 1], lines.join('\n'), 'utf8');
  console.log(`Wrote ${rows.length} slugs to ${process.argv[outIdx + 1]}`);
} else {
  console.log(lines.join('\n'));
}
