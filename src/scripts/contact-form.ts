/**
 * Progressive enhancement for the lead form.
 * Without JS the form natively POSTs to /api/contact, which redirects to
 * /contact/?sent=1. With JS we submit via fetch and swap in the success panel.
 */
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
const trackLeadSubmit = (source: string) => {
  try {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag !== 'function') return;
    gtag('event', 'lead_form_submit', { source: source || 'unspecified' });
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

  // Where the enquiry came from, for the staff email: the page, the site that sent the visitor,
  // and any utm_ campaign tags the visitor arrived with (kept in this tab's storage across pages)
  try {
    const keep = ['utm_source', 'utm_medium', 'utm_campaign'].map((k) => [k, params.get(k)] as const).filter(([, v]) => v);
    if (keep.length) sessionStorage.setItem('la_campaign', keep.map(([k, v]) => `${k}=${v}`).join('&'));
    const set = (name: string, value: string) => {
      const input = form.elements.namedItem(name) as HTMLInputElement | null;
      if (input) input.value = value.slice(0, 300);
    };
    set('page', window.location.pathname);
    set('referrer', document.referrer);
    set('campaign', sessionStorage.getItem('la_campaign') ?? '');
  } catch {
    /* storage can be blocked: the enquiry still goes */
  }

  const submit = form.querySelector<HTMLButtonElement>('[data-form-submit]');
  const errorEl = form.querySelector<HTMLElement>('[data-form-error]');
  const successEl = document.querySelector<HTMLElement>('[data-form-success]');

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

  form.addEventListener('submit', async (e) => {
    if (!form.checkValidity()) {
      return; // let the browser show native validation
    }

    e.preventDefault();
    if (errorEl) errorEl.hidden = true;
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

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Only reached on a real 2xx from /api/contact — i.e. Turnstile
      // passed, validation passed, and the lead email was actually sent.
      trackLeadSubmit((form.elements.namedItem('source') as HTMLInputElement)?.value ?? '');

      if (successEl) {
        form.hidden = true;
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch {
      showError('Sorry — something went wrong. Please WhatsApp or call us instead.');
      // The anti-bot token works once; get a new one so the visitor can try again.
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      if (submit) {
        submit.disabled = false;
        submit.textContent = 'Request free trial class';
      }
    }
  });
}
