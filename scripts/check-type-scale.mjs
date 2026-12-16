// Every fixed text size on the site is a step of the type scale in src/styles/tokens.css
// (audit 5.7.4: there were 26 different sizes, five of them half-pixels). Run: npm test
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const steps = new Set([...tokens.matchAll(/--fs-(\d+):\s*(\d+)px;/g)].map((m) => {
  if (m[1] !== m[2]) throw new Error(`--fs-${m[1]} must be ${m[1]}px, not ${m[2]}px`);
  return m[1];
}));
const problems = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(astro|css)$/.test(name) && !path.endsWith('tokens.css')) {
      readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
        for (const m of line.matchAll(/font-size:\s*([0-9.]+)(px|rem|em)\b/g)) problems.push(`${path}:${i + 1}  ${m[0]} (use a var(--fs-…) step)`);
        for (const m of line.matchAll(/var\(--fs-(\d+)\)/g)) if (!steps.has(m[1])) problems.push(`${path}:${i + 1}  --fs-${m[1]} is not a step of the scale`);
      });
    }
  }
};
walk('src');
if (problems.length) {
  console.error(`Text sizes off the type scale:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Type scale: every fixed text size is one of ${steps.size} steps`);
