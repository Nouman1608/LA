/**
 * Cloudflare Pages Function — POST /api/contact
 *
 * Deployed automatically from the `functions/` directory (independent of the
 * Astro static build). Flow:
 *   1. parse the form submission
 *   2. drop bots via the honeypot field
 *   3. verify the Cloudflare Turnstile token (refused, not waved through, if the secret is missing)
 *   4. email the lead via Resend
 *      then copy it to the school portal's admissions list (../_lib/portal-intake.ts)
 *      and, when the family gave an email address, send them a short acknowledgement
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

// What the visitor reads: one message per kind of failure (the provider's own text stays in the log)
export const MESSAGES = {
  missing: 'Please fill in every field marked *: your name, phone, class and the subjects you are interested in.',
  verification: 'The anti-spam check did not finish. Please wait for its tick, then press the button again.',
  paused: 'Online requests are paused just now. Please WhatsApp or call us on +92 323 9149918.',
  notSent: 'We could not send your request just now. Please WhatsApp or call us on +92 323 9149918.',
} as const;

/** The acknowledgement a family gets: no text of the visitor's is repeated in it */
export function acknowledgementEmail(from: string, to: string, replyTo: string) {
  return {
    from,
    to: [to],
    reply_to: replyTo,
    subject: 'We have your free trial class request',
    html: `
      <p>Thank you for your request for a free trial class at Learners Academy.</p>
      <p>We will contact you soon to arrange it, usually the same day. If you would like to talk
      sooner, WhatsApp or call us on +92 323 9149918.</p>
      <p>Learners Academy<br>Live online IGCSE, O Level and A Level classes</p>
      <p style="color:#666;font-size:13px">You are receiving this because this address was given on the
      request form at learnersacademy.com.pk. If that was not you, you can ignore this email.</p>
    `,
  };
}

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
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
  // Who filled in the form: a parent or guardian, or the student (only these two values)
  const enquirer = ['parent', 'student'].includes(get('enquirer')) ? (get('enquirer') as 'parent' | 'student') : undefined;
  // Where the visitor came from (only ever shown in the staff email, always escaped)
  const page = get('page').slice(0, 300);
  const referrer = get('referrer').slice(0, 300);
  const campaign = get('campaign').slice(0, 300);
  const landing = get('landing').slice(0, 300);
  const latest = get('latest').slice(0, 300);

  const redirect = () =>
    new Response(null, { status: 303, headers: { location: redirectTo } });
  const redirectFail = () =>
    new Response(null, { status: 303, headers: { location: '/contact/' } });

  // 1) Honeypot — pretend success, send nothing.
  if (honeypot) return wantsJson ? json({ ok: true }) : redirect();

  // 2) Basic validation.
  if (!name || !phone || !klass || !details) {
    return wantsJson
      ? json({ ok: false, error: MESSAGES.missing }, 400)
      : redirectFail();
  }

  // 3) Turnstile. Without its secret every request is refused: a missing setting must never let
  // the form through unchecked (audit 3.3.2)
  if (!env.TURNSTILE_SECRET) {
    console.error('contact: TURNSTILE_SECRET is not set, so the form refuses every request');
    return wantsJson
      ? json({ ok: false, error: MESSAGES.paused }, 503)
      : new Response(MESSAGES.paused, { status: 503 });
  }
  const ok = await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('cf-connecting-ip'));
  if (!ok) {
    return wantsJson
      ? json({ ok: false, error: MESSAGES.verification }, 400)
      : redirectFail();
  }

  // The same enquiry to the portal's admissions list, after the staff email, whether or not that
  // email went. The visitor never waits for it (waitUntil) and never sees it fail.
  const toPortal = async (emailFailed: boolean) => {
    const sending = sendToPortal(env, laIntakeBody({ name, phone, email, klass, details, source, enquirer }, newEnquiryId(), emailFailed));
    if (context.waitUntil) context.waitUntil(sending);
    else await sending;
  };

  // 4) Email via Resend.
  if (env.RESEND_API_KEY && env.CONTACT_TO && env.CONTACT_FROM) {
    const html = `
      <h2>New trial request (${escapeHtml(source)})</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Filled in by:</strong> ${enquirer === 'parent' ? 'A parent or guardian' : enquirer === 'student' ? 'The student' : 'Not said'}</p>
      <p><strong>Email:</strong> ${escapeHtml(email) || 'Not provided'}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Class/grade:</strong> ${escapeHtml(klass) || '—'}</p>
      <p><strong>Details:</strong><br>${escapeHtml(details).replace(/\n/g, '<br>') || '—'}</p>
      <p><strong>Came from:</strong> page ${escapeHtml(page) || '—'} · referrer ${escapeHtml(referrer) || 'direct'} · campaign ${escapeHtml(campaign) || '—'}</p>
      <p><strong>First arrived on:</strong> ${escapeHtml(landing) || '—'}${latest ? ` · <strong>Latest visit:</strong> ${escapeHtml(latest)}` : ''}</p>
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
        ? json({ ok: false, error: MESSAGES.notSent }, 502)
        : new Response(MESSAGES.notSent, { status: 502 });
    }
    // The family's acknowledgement, after the staff email went. The visitor never waits for it
    // and never sees it fail.
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254) {
      const acknowledging = fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify(acknowledgementEmail(env.CONTACT_FROM, email, env.CONTACT_TO)),
      }).then((r) => { if (!r.ok) console.error('contact acknowledgement failed', r.status); })
        .catch(() => console.error('contact acknowledgement failed'));
      if (context.waitUntil) context.waitUntil(acknowledging);
      else await acknowledging;
    }
  } else {
    return wantsJson
      ? json({ ok: false, error: MESSAGES.paused }, 503)
      : new Response(MESSAGES.paused, { status: 503 });
  }
  // 5) Success.
  return wantsJson ? json({ ok: true }) : redirect();
};
