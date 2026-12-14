/**
 * Cloudflare Pages Function — POST /api/contact
 *
 * Deployed automatically from the `functions/` directory (independent of the
 * Astro static build). Flow:
 *   1. parse the form submission
 *   2. drop bots via the honeypot field
 *   3. verify the Cloudflare Turnstile token
 *   4. email the lead via Resend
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

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  if (!secret) return true; // not configured yet → don't block (dev/preview)
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  const data = (await res.json()) as { success: boolean };
  return data.success === true;
}

export const onRequestPost: PagesFn = async (context) => {
  const { request, env } = context;
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const form = await request.formData();

  const get = (k: string) => String(form.get(k) ?? '').trim();
  const honeypot = get('hp_check');
  const name = get('name');
  const email = get('email');
  const phone = get('phone');
  const klass = get('class');
  const details = get('details');
  const source = get('source') || 'website';
  // A hidden field the visitor can change: only ever a path on this site, never another address
  const requested = get('redirect');
  const redirectTo = /^\/(?![\/\\])[^\s]*$/.test(requested) ? requested : '/contact/?sent=1';
  const token = get('cf-turnstile-response');
  // Where the visitor came from (only ever shown in the staff email, always escaped)
  const page = get('page').slice(0, 300);
  const referrer = get('referrer').slice(0, 300);
  const campaign = get('campaign').slice(0, 300);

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
  const ok = await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('cf-connecting-ip'));
  if (!ok) {
    return wantsJson
      ? json({ ok: false, error: 'Verification failed. Please try again.' }, 400)
      : redirectFail();
  }

  // The same enquiry to the portal's admissions list, after the staff email, whether or not that
  // email went. The visitor never waits for it (waitUntil) and never sees it fail.
  const toPortal = async (emailFailed: boolean) => {
    const sending = sendToPortal(env, laIntakeBody({ name, phone, email, klass, details, source }, newEnquiryId(), emailFailed));
    if (context.waitUntil) context.waitUntil(sending);
    else await sending;
  };

  // 4) Email via Resend.
  if (env.RESEND_API_KEY && env.CONTACT_TO && env.CONTACT_FROM) {
    const html = `
      <h2>New trial request (${escapeHtml(source)})</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email) || 'Not provided'}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Class/grade:</strong> ${escapeHtml(klass) || '—'}</p>
      <p><strong>Details:</strong><br>${escapeHtml(details).replace(/\n/g, '<br>') || '—'}</p>
      <p><strong>Came from:</strong> page ${escapeHtml(page) || '—'} · referrer ${escapeHtml(referrer) || 'direct'} · campaign ${escapeHtml(campaign) || '—'}</p>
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
        subject: `Trial request — ${name}`,
        html,
      }),
    }).catch(async (error: unknown) => {
      await toPortal(true);
      throw error;
    });
    await toPortal(!resp.ok);
    if (!resp.ok) {
      // The mail provider's own error text is for the log, not the visitor
      console.error('contact email failed', resp.status);
      return wantsJson
        ? json({ ok: false, error: 'Could not send. Please WhatsApp or call us.' }, 502)
        : new Response('Sorry, we could not send your request. Please WhatsApp or call us.', { status: 502 });
    }
  } else {
    return wantsJson
      ? json({ ok: false, error: 'Please WhatsApp or call us to book your trial.' }, 503)
      : new Response('Please WhatsApp or call us to book your trial.', { status: 503 });
  }
  // 5) Success.
  return wantsJson ? json({ ok: true }) : redirect();
};
