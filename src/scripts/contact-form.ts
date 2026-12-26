/**
 * Progressive enhancement for the lead form.
 * Without JS the form natively POSTs to /api/contact, which redirects to
 * /contact/?sent=1. With JS we submit via fetch and swap in the success panel.
 */
import { recordReading, recordVisit } from './visit-source';

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

/**
 * Analytics: report a genuine, completed lead submission.
 *
 * Safe by construction -- never throws if gtag is missing (script blocked,
 * ad blocker, offline). Submitting the form must never depend on analytics
 * succeeding, so every failure here is swallowed.
 *
 * Only categorical data is ever sent. The lead's name, email, phone, class
 * and message stay out of the payload entirely.
 */
const trackLeadSubmit = (formLocation: string) => {
  try {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag !== 'function') return;
    // Not called `source`: Google Analytics reads a parameter of that name as the traffic source,
    // which made a false "contact-page" source appear in its reports
    gtag('event', 'lead_form_submit', { form_location: formLocation || 'unspecified' });
  } catch {
    /* analytics must never break the form */
  }
};

if (form) {
  const params = new URLSearchParams(window.location.search);
  const grade = form.elements.namedItem('class') as HTMLInputElement;
  const details = form.elements.namedItem('details') as HTMLTextAreaElement;
  if (!grade.value) grade.value = (params.get('level') ?? '').slice(0, 80);
  if (!details.value) details.value = (params.get('course') ?? '').slice(0, 240);

  // Where the enquiry came from, for the staff email (see visit-source.ts)
  const visit = recordVisit();
  const set = (name: string, value: string) => {
    const input = form.elements.namedItem(name) as HTMLInputElement | null;
    if (input) input.value = value.slice(0, 300);
  };
  set('page', window.location.pathname);
  // The page they were reading before this form (see visit-source.ts)
  set('reading', recordReading());
  // One reference for this page load: pressing the button again sends the same one, so the
  // school's portal keeps a single record. The same shape as the server's own references.
  const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  try {
    const tail = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ALPHABET[b % ALPHABET.length]).join('');
    set('ref', `LA-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${tail}`);
  } catch {
    /* the server makes one */
  }
  if (visit) {
    const { first, latest } = visit;
    set('landing', first.landing);
    set('referrer', first.referrer);
    set('campaign', first.campaign);
    if (JSON.stringify(first) !== JSON.stringify(latest)) {
      set('latest', [latest.landing, latest.referrer, latest.campaign].filter(Boolean).join(' · '));
    }
  }

  const submit = form.querySelector<HTMLButtonElement>('[data-form-submit]');
  const errorEl = form.querySelector<HTMLElement>('[data-form-error]');
  const successEl = document.querySelector<HTMLElement>('[data-form-success]');
  // The reference on the thank-you panel: the one the server answered with, or the one we sent
  const showReference = (ref: string) => {
    const line = successEl?.querySelector<HTMLElement>('[data-form-ref]');
    const value = line?.querySelector<HTMLElement>('[data-form-ref-value]');
    if (!line || !value || !/^LA-\d{6}-[2-9A-HJ-NP-Z]{6}$/.test(ref)) return;
    value.textContent = ref;
    line.hidden = false;
  };

  // No-JS redirect fallback lands on …?sent=1 — show the thank-you on load.
  // Deliberately fires no analytics event: this URL survives reload, back
  // and bookmarking, so counting it would inflate the conversion number the
  // same way the GA4 page-view rule already does. See this file's commit
  // message for the evidence.
  if (new URLSearchParams(window.location.search).get('sent') === '1' && successEl) {
    form.hidden = true;
    successEl.hidden = false;
  }

  const showError = (msg: string) => {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.hidden = false;
  };

  // The anti-spam check's script, added only when the form comes near the screen or is touched,
  // so it no longer slows every page's first load (audit 3.3.3). It draws itself into the
  // .cf-turnstile box as soon as it loads.
  let turnstileAdded = false;
  const addTurnstile = () => {
    if (turnstileAdded) return;
    turnstileAdded = true;
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  };
  form.addEventListener('focusin', addTurnstile, { once: true });
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        near.disconnect();
        addTurnstile();
      }
    }, { rootMargin: '600px 0px' });
    near.observe(form);
  } else {
    addTurnstile();
  }

  // What went wrong, in words the visitor can act on (audit 5.7.2). The server sends its own
  // sentence for each case; these cover a missing one and a dropped connection.
  const CALL_US = 'Please WhatsApp or call us on +92 323 9149918.';
  const messageFor = (status: number): string =>
    status === 400 ? 'Please check the fields marked * and the anti-spam tick, then press the button again.'
      : status === 503 ? `Online requests are paused just now. ${CALL_US}`
        : `We could not send your request just now. ${CALL_US}`;
  class SendError extends Error {}
  // How many times the button was pressed before the anti-spam check had finished
  let waits = 0;

  form.addEventListener('submit', async (e) => {
    if (!form.checkValidity()) {
      return; // let the browser show native validation
    }

    e.preventDefault();
    if (errorEl) errorEl.hidden = true;
    // The anti-spam check has to finish first: its tick puts a token in the form. Without one the
    // server would refuse, so say so here and send nothing.
    addTurnstile();
    const token = form.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
    if (!token?.value) {
      waits += 1;
      showError(`Please wait a moment for the anti-spam check to show its tick, then press the button again.${waits > 1 ? ` If the tick never appears, ${CALL_US.charAt(0).toLowerCase()}${CALL_US.slice(1)}` : ''}`);
      return;
    }
    if (submit) {
      submit.disabled = true;
      submit.textContent = 'Sending…';
    }

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) {
        let sentence = '';
        try {
          sentence = String(((await res.json()) as { error?: unknown }).error ?? '');
        } catch {
          /* not JSON: use our own sentence */
        }
        throw new SendError(sentence || messageFor(res.status));
      }

      // Only reached on a real 2xx from /api/contact — i.e. Turnstile
      // passed, validation passed, and the request was received (the staff
      // email went or, failing that, the school's portal saved it).
      trackLeadSubmit((form.elements.namedItem('source') as HTMLInputElement)?.value ?? '');
      let ref = '';
      try {
        ref = String(((await res.json()) as { ref?: unknown }).ref ?? '');
      } catch {
        /* no reference in the answer: nothing to show */
      }
      showReference(ref);

      if (successEl) {
        form.hidden = true;
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (err) {
      showError(err instanceof SendError
        ? err.message
        : `Your connection dropped before the request was sent. Check it and try again, or ${CALL_US.charAt(0).toLowerCase()}${CALL_US.slice(1)}`);
      // The anti-bot token works once; get a new one so the visitor can try again.
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      if (submit) {
        submit.disabled = false;
        submit.textContent = 'Request free trial class';
      }
    }
  });
}
