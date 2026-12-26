/**
 * public/_routes.json lists the files that skip the server function (functions/_middleware.ts).
 * A page must never be on that list: it would lose its redirects and the analytics consent tag.
 * This happened to /teachers/ when the rule "/teachers/*" was meant for the photos only.
 *
 * Fails when: a folder rule ("/name/*") covers a page, or a teacher photo is missing from the list.
 *
 * public/_redirects: Cloudflare counts every rule written below the first wildcard rule (a source
 * with * or :name) as a wildcard rule, allows 100 of them, and silently ignores the rest. So the
 * wildcard rules sit in the last section of the file. Fails when a plain rule is written below one.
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

const WILDCARD = /\*|:[A-Za-z]\w*/;
let plain = 0;
let wildcards = 0;
let firstWildcardLine = 0;
readFileSync('public/_redirects', 'utf8').split('\n').forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith('#')) return;
  const source = line.split(/\s+/)[0];
  if (source.startsWith('https://')) return; // Cloudflare skips a source with a host name
  if (WILDCARD.test(source)) {
    wildcards += 1;
    firstWildcardLine ||= i + 1;
  } else if (firstWildcardLine) {
    problems.push(`public/_redirects line ${i + 1}: "${source}" is below the wildcard rules (they start on line ${firstWildcardLine}) - move it above them, or Cloudflare may ignore it`);
  } else {
    plain += 1;
  }
});
if (plain > 2000) problems.push('public/_redirects: more than 2,000 plain rules');
if (wildcards > 100) problems.push('public/_redirects: more than 100 wildcard rules');

if (problems.length) {
  console.error('public/_routes.json and public/_redirects:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`routes ok: ${exclude.length} static rules, no page excluded`);
console.log(`redirects ok: ${plain} plain rules, then ${wildcards} wildcard rules last`);
