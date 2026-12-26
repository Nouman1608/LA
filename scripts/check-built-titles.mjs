// Every built page's search title, after the build (npm run build runs this as "postbuild").
// A title over 70 characters fails the build; one between 61 and 70 is listed, because cutting a
// subject, level, board, code or place out of it would cost more than the few characters search
// results trim from its end. See searchTitle() in src/data/search-snippet.ts.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
if (!existsSync(DIST)) { console.error('check-built-titles: no dist folder; run the build first'); process.exit(1); }
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const pages = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) {
      const title = readFileSync(path, 'utf8').match(/<title>([^<]*)<\/title>/)?.[1];
      pages.push({ path: path.replaceAll('\\', '/').slice(DIST.length).replace(/index\.html$/, ''), title: title === undefined ? undefined : decode(title) });
    }
  }
};
walk(DIST);
const missing = pages.filter((p) => !p.title);
const tooLong = pages.filter((p) => p.title && p.title.length > 70);
const long = pages.filter((p) => p.title && p.title.length > 60 && p.title.length <= 70);
for (const p of missing) console.error(`no title: ${p.path}`);
for (const p of tooLong) console.error(`title is ${p.title.length} characters (limit 70): ${p.path}  "${p.title}"`);
if (missing.length || tooLong.length) process.exit(1);
console.log(`Search titles: ${pages.length} pages, ${pages.length - long.length} within 60 characters, ${long.length} between 61 and 70 (kept whole for their search terms), none longer.`);
