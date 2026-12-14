// Writes dist/_routes.json, which tells Cloudflare Pages which addresses run the code in functions/.
//
// Without it every request runs that code, images and stylesheets included, and each one counts
// against the account's daily allowance. Pages still run it (redirects, cookie-consent region);
// plain files are listed here and served directly.
//
// The list is built from the files the build produced, one exact path each, because the photo
// folders share their names with pages: a "/teachers/*" rule would skip the Teachers page too.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Cloudflare's limits: 100 rules in all (one is the "/*" include), 100 characters per rule.
const MAX_EXCLUDES = 99;
const MAX_RULE_LENGTH = 100;
// Read by Cloudflare, never served as files.
const NOT_SERVED = new Set(['/_headers', '/_redirects', '/_routes.json']);
// Hashed build output: nothing but files, so one rule covers the folder.
const FILES_ONLY_FOLDER = '/_astro';

function filesUnder(dir, base = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${base}/${entry.name}`;
    if (entry.isDirectory()) return path === FILES_ONLY_FOLDER ? [] : filesUnder(join(dir, entry.name), path);
    return [path];
  });
}

/** The exclude rules for a build folder: the hashed-assets folder, then each other file that is not a page. */
export function routeExcludes(buildDir) {
  const files = filesUnder(buildDir)
    .filter((path) => !path.endsWith('.html') && !NOT_SERVED.has(path))
    // A rule is compared with the address as requested: skip names that would be percent-encoded.
    .filter((path) => /^[A-Za-z0-9._/-]+$/.test(path) && path.length <= MAX_RULE_LENGTH)
    .sort();
  return [`${FILES_ONLY_FOLDER}/*`, ...files];
}

/** Astro integration: write the file once the build has finished. */
export function routesFile() {
  return {
    name: 'routes-file',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const buildDir = fileURLToPath(dir);
        const all = routeExcludes(buildDir);
        const exclude = all.slice(0, MAX_EXCLUDES);
        if (all.length > exclude.length) {
          // Still correct, only less thrifty: the files left out run the server code as before.
          logger.warn(`_routes.json: ${all.length - exclude.length} files left out (Cloudflare allows 100 rules). Move images into src/assets so they are built into ${FILES_ONLY_FOLDER}/.`);
        }
        writeFileSync(join(buildDir, '_routes.json'), `${JSON.stringify({ version: 1, include: ['/*'], exclude }, null, 2)}\n`);
        logger.info(`_routes.json: ${exclude.length} file rules`);
      },
    },
  };
}
