/**
 * The search-result description of a course page, with the price and the free trial class in it
 * (audit 5.3.2: rivals lead with a free trial, and families compare on price before they click).
 * Most descriptions end in one of two stock sentences, which give way to the price. A description
 * written by hand carries the price itself; anything else gets the missing facts added where they
 * still fit what search engines show (about 160 characters). The price comes from the page's own
 * data, never typed here. Tested by scripts/test-search-snippets.mjs (npm test), which also fails
 * a description that still lacks either fact.
 */
export const SNIPPET_MAX = 160;
export const STOCK_ENDINGS = [
  'Expert tutors, small groups or 1-to-1. Based in Pakistan.', // course pages
  'Examiner-focused tuition, past papers and progress reports.', // subject hubs
];

export function withPriceAndTrial(description: string, priceFrom: string): string {
  const text = (description ?? '').trim();
  const hasPrice = /₨|\bRs\.? ?\d/.test(text);
  const hasTrial = /free (?:\w+ )?trial|first class free/i.test(text);
  if (hasPrice && hasTrial) return text;
  const fits = (s: string) => s.length <= SNIPPET_MAX;
  const price = `Group classes from ₨ ${priceFrom}/month`;
  const trial = hasTrial ? '' : ' Free trial class.';
  const longFacts = (hasPrice ? '' : `${price}, or 1-to-1.`) + trial;
  const shortFacts = (hasPrice ? '' : `${price}.`) + trial;
  const stock = STOCK_ENDINGS.find((s) => text.includes(s));
  for (const facts of [longFacts, shortFacts]) {
    const out = stock ? text.replace(stock, facts.trim()) : `${text} ${facts.trim()}`;
    if (fits(out)) return out;
  }
  return text;
}

/**
 * The title search results show. Search engines display about 60 characters, and they add the site
 * name themselves, so a long title gives up the " | Learners Academy" ending first, then a few
 * words that carry no meaning. It never gives up a subject, level, board, code or place: those are
 * what families search for, and a title a little over 60 is only cut short on screen.
 * scripts/check-built-titles.mjs checks every built page after the build.
 */
export const TITLE_MAX = 60;
export function searchTitle(title: string, brand: string): string {
  const steps: Array<(t: string) => string> = [
    (t) => (t.endsWith(` | ${brand}`) ? t.slice(0, -(brand.length + 3)) : t),
    (t) => t.replace(' Online Tuition in Pakistan', ' Online Tuition Pakistan'),
    (t) => t.replace(' — A Level, IGCSE & O Level', ' — IGCSE, O & A Level'),
    (t) => t.replace(/ and /g, ' & '),
  ];
  let out = title.trim();
  for (const step of steps) {
    if (out.length <= TITLE_MAX) break;
    out = step(out);
  }
  return out;
}
