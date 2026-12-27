// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { buildLastmodMap } from './scripts/sitemap-lastmod.mjs';

// Real per-file git dates; empty map (= no lastmod emitted) if git is unavailable.
const lastmod = buildLastmodMap();

/** Tables written in Markdown have header cells without a scope; screen readers need it to read a
    cell together with its column (audit of 26 December 2026, UX-02). */
function tableHeaderScope() {
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'th' && !node.properties?.scope) {
      node.properties = { ...node.properties, scope: 'col' };
    }
    for (const child of node.children ?? []) visit(child);
  };
  return visit;
}

// https://astro.build/config
export default defineConfig({
  site: 'https://learnersacademy.com.pk',
  trailingSlash: 'always',
  markdown: { rehypePlugins: [tableHeaderScope] },
  integrations: [
    mdx(),
    sitemap({
      // Drop draft/utility pages from the sitemap.
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const date = lastmod.get(new URL(item.url).pathname);
        if (date) item.lastmod = date;
        return item;
      },
    }),
  ],
  build: {
    // Emit /about/index.html etc. — matches trailingSlash:'always'.
    format: 'directory',
  },
});
