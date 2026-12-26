/**
 * Remembers how a visitor reached the site, so an enquiry sent from a later page still says which
 * campaign or website brought them. Runs on every page.
 *
 * Kept in this tab only (sessionStorage), whatever the cookie choice, and sent only with an
 * enquiry. The privacy page says so. It holds addresses, campaign tags and the heading of the last
 * page read, nothing personal.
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

/**
 * The page a visitor was reading before they reached a form, so a request sent from the contact
 * page still says "Cadet College Test Preparation (/cadet-colleges-test/)". The contact page
 * itself is never remembered. `remember` is what to keep for the next page; `forForm` is what a
 * form on this page should send.
 */
export function nextReading(stored: string, path: string, heading: string): { remember: string; forForm: string } {
  if (/^\/contact\/?$/.test(path)) return { remember: stored, forForm: stored };
  const title = heading.replace(/\s+/g, ' ').trim().slice(0, 150);
  const here = (title ? `${title} (${path})` : path).slice(0, 200);
  return { remember: here, forForm: here };
}

/** Records this page and returns what a form here should send. '' where the browser blocks storage. */
export function recordReading(): string {
  try {
    const { remember, forForm } = nextReading(
      sessionStorage.getItem('la_reading') ?? '',
      window.location.pathname,
      document.querySelector('h1')?.textContent ?? '',
    );
    sessionStorage.setItem('la_reading', remember);
    return forForm;
  } catch {
    return '';
  }
}

if (typeof window !== 'undefined') {
  recordVisit();
  recordReading();
}
