/**
 * public/_routes.json lists the files that skip the server function (functions/_middleware.ts).
 * A page must never be on that list: it would lose its redirects and the analytics consent tag.
 * This happened to /teachers/ when the rule "/teachers/*" was meant for the photos only.
 *
 * Fails when: a folder rule ("/name/*") covers a page, or a teacher photo is missing from the list.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const { exclude } = JSON.parse(readFileSync('public/_routes.json', 'utf8'));
const problems = [];

for (const rule of exclude) {
  if (!rule.endsWith('/*')) continue;
  const name = rule.slice(1, -2);
  if (existsSync(`src/pages/${name}.astro`) || existsSync(`src/pages/${name}`)) {
    problems.push(`"${rule}" also covers the page /${name}/ - list the files one by one instead`);
  }
}

for (const file of readdirSync('public/teachers')) {
  if (!exclude.includes(`/teachers/${file}`)) {
    problems.push(`public/teachers/${file} is not in public/_routes.json - add "/teachers/${file}" to "exclude"`);
  }
}

if (exclude.length + 1 > 100) problems.push('more than 100 rules: Cloudflare Pages will reject the file');

if (problems.length) {
  console.error('public/_routes.json:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`routes ok: ${exclude.length} static rules, no page excluded`);
