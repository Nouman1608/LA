/**
 * Cloudflare Pages Function — POST /api/contact
 *
 * Deployed automatically from the `functions/` directory (independent of the
 * Astro static build). Flow:
 *   1. parse the form submission (each field cut to a sensible length)
 *   2. drop bots via the honeypot field
 *   3. verify the Cloudflare Turnstile token
 *   4. email the lead via Resend, with the page the enquiry came from
 *      then copy it to the school portal's admissions list (../_lib/portal-intake.ts)
 *   5. respond with JSON (fetch) or a 303 redirect (no-JS fallback)
 *
 * Required environment variables (set in the Pages dashboard):
 *   TURNSTILE_SECRET  - Turnstile secret key
 *   RESEND_API_KEY    - Resend API key
 *   CONTACT_TO        - destination inbox, e.g. nouman.ahmed@learnersacademy.pk
 *   CONTACT_FROM      - verified sender, e.g. "Learners Academy <web@learnersacademy.com.pk>"
 * Optional (nothing is sent to the portal without both):
 *   PORTAL_INTAKE_URL    - the portal's intake address
 *   PORTAL_INTAKE_SECRET - shared with the portal
 */

import { laIntakeBody, newEnquiryId, sendToPortal, type IntakeEnv } from '../_lib/portal-intake.ts';

interface Env extends IntakeEnv {
  TURNSTILE_SECRET: string;
  RESEND_API_KEY: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
}

type PagesFn = (ctx: { request: Request; env: Env; waitUntil?: (work: Promise<unknown>) => void }) => Promise<Response>;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );
}

/**
 * The longest value kept from each field. Longer text is cut, never refused: a family is not
 * turned away for writing a lot. The first five match what the portal keeps.
 */
const MAX_LENGTH = { name: 200, email: 255, phone: 40, class: 200, details: 5000, source: 40, origin: 300 } as const;

/** A filled-in form is a few kilobytes. Far beyond that, it is not a family writing to us. */
const MAX_BODY_BYTES = 64 * 1024;

/** After a no-JS submission the visitor is only ever sent to a page on this site. */
function ownPage(path: string, fallback: string): string {
  return /^\/(?![/\\])/.test(path) ? path : fallback;
}

/** The page the form was on, from the browser's Referer header: the no-JS fallback for `page`. */
function refererPath(request: Request): string {
  try {
    const referer = new URL(request.headers.get('referer') ?? '');
    return referer.host === new URL(request.url).host ? referer.pathname + referer.search : '';
  } catch {
    return '';
  }
}

/** 'off' means the secret is missing, so nothing could be checked. */
async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<'passed' | 'failed' | 'off'> {
  if (!secret) return 'off';
  if (!token) return 'failed';
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  const data = (await res.json()) as { success: boolean };
  return data.success === true ? 'passed' : 'failed';
}

export const onRequestPost: PagesFn = async (context) => {
  const { request, env } = context;
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    const tooLong = 'That message is too long to send. Please shorten it, or WhatsApp us.';
    return wantsJson ? json({ ok: false, error: tooLong }, 413) : new Response(tooLong, { status: 413 });
  }
  const form = await request.formData();

  const get = (k: string, max = 4096) => String(form.get(k) ?? '').trim().slice(0, max);
  const honeypot = get('hp_check');
  const name = get('name', MAX_LENGTH.name);
  const email = get('email', MAX_LENGTH.email);
  const phone = get('phone', MAX_LENGTH.phone);
  const klass = get('class', MAX_LENGTH.class);
  const details = get('details', MAX_LENGTH.details);
  const source = get('source', MAX_LENGTH.source) || 'website';
  const redirectTo = ownPage(get('redirect'), '/contact/?sent=1');
  const token = get('cf-turnstile-response');
  // Where the enquiry came from. Filled in by the form's script; shown to staff, nothing else.
  const origin = {
    page: get('page', MAX_LENGTH.origin) || refererPath(request).slice(0, MAX_LENGTH.origin),
    from: get('from', MAX_LENGTH.origin),
    landing: get('landing', MAX_LENGTH.origin),
    campaign: get('campaign', MAX_LENGTH.origin),
  };

  const redirect = () =>
    new Response(null, { status: 303, headers: { location: redirectTo } });
  const redirectFail = () =>
    new Response(null, { status: 303, headers: { location: '/contact/' } });

  // 1) Honeypot — pretend success, send nothing.
  if (honeypot) return wantsJson ? json({ ok: true }) : redirect();

  // 2) Basic validation.
  if (!name || !phone || !klass || !details) {
    return wantsJson
      ? json({ ok: false, error: 'Missing required fields.' }, 400)
      : redirectFail();
  }

  // 3) Turnstile.
  const botCheck = await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('cf-connecting-ip'));
  if (botCheck === 'failed') {
    return wantsJson
      ? json({ ok: false, error: 'Verification failed. Please try again.' }, 400)
      : redirectFail();
  }
  // Secret missing: the enquiry is still accepted, because a lost family costs more than a spam
  // email, but the staff email says so, so the missing setting is noticed and put right.
  const unchecked = botCheck === 'off';
  if (unchecked) console.error('contact: anti-bot check is off, TURNSTILE_SECRET is not set');

  // The same enquiry to the portal's admissions list, after the staff email, whether or not that
  // email went. The visitor never waits for it (waitUntil) and never sees it fail.
  const toPortal = async (emailFailed: boolean) => {
    const sending = sendToPortal(env, laIntakeBody({ name, phone, email, klass, details, source }, newEnquiryId(), emailFailed));
    if (context.waitUntil) context.waitUntil(sending);
    else await sending;
  };

  // 4) Email via Resend.
  if (env.RESEND_API_KEY && env.CONTACT_TO && env.CONTACT_FROM) {
    const originLines = [
      ['Form on page', origin.page],
      ['Page before that', origin.from],
      ['First page of this visit', origin.landing],
      ['Campaign', origin.campaign],
    ]
      .filter(([, value]) => value)
      .map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`)
      .join('\n      ');
    const html = `
      <h2>New trial request (${escapeHtml(source)})</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email) || 'Not provided'}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Class/grade:</strong> ${escapeHtml(klass) || '—'}</p>
      <p><strong>Details:</strong><br>${escapeHtml(details).replace(/\n/g, '<br>') || '—'}</p>
      ${originLines ? `<h3>Where this enquiry came from</h3>\n      ${originLines}` : ''}
      ${unchecked ? '<p><em>Not checked by the anti-bot test: TURNSTILE_SECRET is missing in the Cloudflare Pages settings.</em></p>' : ''}
    `;
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        ...(email ? { reply_to: email } : {}),
        subject: `Trial request — ${name}${unchecked ? ' [not bot-checked]' : ''}`,
        html,
      }),
    }).catch(async (error: unknown) => {
      await toPortal(true);
      throw error;
    });
    await toPortal(!resp.ok);
    if (!resp.ok) {
      // The mail service's own wording stays in the log, not on the visitor's screen.
      console.error('contact: staff email failed, status', resp.status);
      const failed = 'Could not send. Please WhatsApp or call us.';
      return wantsJson ? json({ ok: false, error: failed }, 502) : new Response(failed, { status: 502 });
    }
  } else {
    return wantsJson
      ? json({ ok: false, error: 'Please WhatsApp or call us to book your trial.' }, 503)
      : new Response('Please WhatsApp or call us to book your trial.', { status: 503 });
  }
  // 5) Success.
  return wantsJson ? json({ ok: true }) : redirect();
};
