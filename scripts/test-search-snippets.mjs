// Every course page and subject hub carries the price and the free trial class in its search
// description, within what search engines show, and a typed price matches the page's own fee.
// Run: npm test
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withPriceAndTrial, SNIPPET_MAX } from '../src/data/search-snippet.ts';
import { pkFees } from '../src/data/pricing.ts';

const groupFees = new Set([pkFees.groupIgcse, pkFees.groupALevel].map((n) => n.toLocaleString('en-US')));
const read = (dir) => readdirSync(dir).filter((n) => n.endsWith('.mdx')).map((n) => [n, readFileSync(join(dir, n), 'utf8')]);
const field = (src, name) => {
  const m = src.match(new RegExp(`^${name}:\\s*"?([^"\\n]+)"?\\s*$`, 'm'));
  return m?.[1];
};
const seoDescription = (src) => {
  const json = src.match(/^seo: (\{.*\})$/m);
  if (json) return JSON.parse(json[1]).description;
  const m = src.match(/^seo:\n(?:  .*\n)*?  description: (.*)$/m);
  if (!m) return undefined;
  const raw = m[1].trim();
  return raw.startsWith('"') ? JSON.parse(raw) : raw;
};
const problems = [];
const check = (where, description, fee) => {
  const out = withPriceAndTrial(description, fee);
  const typed = [...out.matchAll(/₨ ?([\d,]+)/g)].map((m) => m[1]);
  if (!typed.length) problems.push(`${where}: no price in "${out}"`);
  for (const amount of typed) if (amount !== fee) problems.push(`${where}: says ₨ ${amount}, the page's group fee is ₨ ${fee}`);
  if (!/free (?:\w+ )?trial|first class free/i.test(out)) problems.push(`${where}: no free trial in "${out}"`);
  if (out.length > SNIPPET_MAX) problems.push(`${where}: ${out.length} characters (limit ${SNIPPET_MAX}): "${out}"`);
};

// Course pages: the fee is the page's own priceFrom
const hubFees = {};
let courses = 0;
for (const [name, src] of read('src/content/subject-boards')) {
  if (/^draft: true/m.test(src)) continue;
  const fee = field(src, 'priceFrom');
  const description = seoDescription(src);
  if (!fee || !description) { problems.push(`${name}: no priceFrom or seo description found`); continue; }
  if (!groupFees.has(fee)) problems.push(`${name}: priceFrom ${fee} is not a group fee in src/data/pricing.ts`);
  check(name, description, fee);
  courses++;
  const hub = field(src, 'subjectHub') ?? field(src, 'subject');
  (hubFees[hub] ??= []).push(Number(fee.replace(/,/g, '')));
}
// Subject hubs: the lowest fee of the hub's own courses, as src/pages/subjects/[slug].astro works it out
let hubs = 0;
for (const [name, src] of read('src/content/subjects')) {
  if (/^draft: true/m.test(src)) continue;
  const own = hubFees[name.replace(/\.mdx$/, '')];
  const fee = own ? Math.min(...own).toLocaleString('en-US') : (src.match(/amount: "?([\d,]+)/)?.[1] ?? '19,000');
  check(`subjects/${name}`, seoDescription(src) ?? field(src, 'subcopy'), fee);
  hubs++;
}
// Blog posts: the title search results show (the short `seoTitle`, else the title) fits in 60
// characters (audit 3.2.4); the page heading keeps the full title
let posts = 0;
for (const name of readdirSync('src/content/blog').filter((n) => n.endsWith('.md'))) {
  const src = readFileSync(join('src/content/blog', name), 'utf8');
  if (/^draft: true/m.test(src)) continue;
  const shown = field(src, 'seoTitle') ?? field(src, 'title');
  if (!shown) { problems.push(`blog/${name}: no title`); continue; }
  if (shown.length > 60) problems.push(`blog/${name}: search title is ${shown.length} characters (limit 60); add a shorter seoTitle`);
  posts++;
}

// The helper itself: a description already saying both is left alone
const both = 'Chemistry from ₨ 19,000/month. Free trial class.';
if (withPriceAndTrial(both, '19,000') !== both) problems.push('a description with both facts was changed');

if (problems.length) {
  console.error(`Search descriptions:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Search descriptions: ${courses} course pages and ${hubs} subject hubs carry the price and the free trial class, all within ${SNIPPET_MAX} characters; ${posts} blog titles fit in 60.`);
