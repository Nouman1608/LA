/**
 * Remembers how a visitor reached the site, so an enquiry sent from a later page still says which
 * campaign or website brought them. Runs on every page.
 *
 * Kept in this tab only (sessionStorage), whatever the cookie choice, and sent only with an
 * enquiry. The privacy page says so. It holds addresses and campaign tags, nothing personal.
 */
export interface Touch {
  /** Path of the page they arrived on. */
  landing: string;
  /** The other website that sent them, or ''. */
  referrer: string;
  /** utm_ tags on the arrival address, or ''. */
  campaign: string;
}
export interface Visit {
  first: Touch;
  latest: Touch;
}

const TAGS = ['utm_source', 'utm_medium', 'utm_campaign'];

/** The record after seeing one page. The first arrival never changes; the latest one moves only
    on a new arrival (a tagged address, or coming from another website). */
export function nextVisit(stored: Visit | null, pageUrl: string, referrer: string): Visit {
  const url = new URL(pageUrl);
  let from = '';
  try {
    if (referrer && new URL(referrer).host !== url.host) from = referrer;
  } catch {
    /* not an address: ignore it */
  }
  const campaign = TAGS.flatMap((tag) => {
    const value = url.searchParams.get(tag);
    return value ? [`${tag}=${value.slice(0, 80)}`] : [];
  }).join('&');
  const here: Touch = { landing: url.pathname, referrer: from.slice(0, 200), campaign };
  if (!stored) return { first: here, latest: here };
  return campaign || from ? { first: stored.first, latest: here } : stored;
}

/** Records this page and returns the visit so far. Null where the browser blocks storage. */
export function recordVisit(): Visit | null {
  try {
    const raw = sessionStorage.getItem('la_visit');
    const visit = nextVisit(raw ? (JSON.parse(raw) as Visit) : null, window.location.href, document.referrer);
    sessionStorage.setItem('la_visit', JSON.stringify(visit));
    return visit;
  } catch {
    return null;
  }
}

if (typeof window !== 'undefined') recordVisit();
