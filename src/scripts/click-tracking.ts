/**
 * Counts taps on WhatsApp, phone and email links, and gives every WhatsApp link a starting message
 * that says which page it was tapped on (so the office can see where a chat came from).
 * Runs on every page. Never throws: analytics must not get in the way of a link.
 */
type Gtag = (...args: unknown[]) => void;

const kinds: Array<[RegExp, string]> = [
  [/^https:\/\/wa\.me\//, 'whatsapp_click'],
  [/^tel:/, 'phone_click'],
  [/^mailto:/, 'email_click'],
];

document.addEventListener(
  'click',
  (event) => {
    try {
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href') ?? '';
      const kind = kinds.find(([pattern]) => pattern.test(href))?.[1];
      if (!kind) return;
      const page = window.location.pathname;
      if (kind === 'whatsapp_click' && !/[?&]text=/.test(href)) {
        const note = `Hi! I'd like to ask about classes at Learners Academy. (I'm on ${page})`;
        link.setAttribute('href', `${href}${href.includes('?') ? '&' : '?'}text=${encodeURIComponent(note)}`);
      }
      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      if (typeof gtag === 'function') gtag('event', kind, { page });
    } catch {
      /* never in the way of a link */
    }
  },
  true,
);
