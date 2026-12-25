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
 * The enquiry counts as received when the staff email went or, if it did not, when the portal
 * saved its copy. Each enquiry has one reference: the form makes it once per page load, so a
 * second press of the button sends the same one and the portal keeps a single record.
 * No outside call can crash the function: each has a time limit, and a failure is an answer.
 *
 * Required environment variables (set in the Pages dashboard):
 *   TURNSTILE_SECRET  - Turnstile secret key
 *   RESEND_API_KEY    - Resend API key
 *   CONTACT_TO        - destination inbox, e.g. nouman.ahmed@learnersacademy.pk
 *   CONTACT_FROM      - verified sender, e.g. "Learners Academy <web@learnersacademy.com.pk>"
 * Optional (nothing is sent to the portal without both; the staff email then says so):
 *   PORTAL_INTAKE_URL    - the portal's intake address
 *   PORTAL_INTAKE_SECRET - shared with the portal
 */

import { intakeSettings, isEnquiryId, laIntakeBody, newEnquiryId, sendToPortal, type IntakeEnv } from '../_lib/portal-intake.ts';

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
  phone: 'Please check the phone number: digits only, starting with your country code if you are outside Pakistan (for example +971 50 123 4567).',
  verification: 'The anti-spam check did not finish. Please wait for its tick, then press the button again.',
  checkDown: 'The anti-spam check is not answering just now. Please try again in a minute, or WhatsApp or call us on +92 323 9149918.',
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

/**
 * A number the office can try: digits and the usual separators only, 7 to 15 digits in all.
 * This is a check of what was typed, not proof that the number is reachable.
 */
export function phoneLooksUsable(phone: string): boolean {
  const digits = phone.replace(/\D/g, '').length;
  return /^[\d\s+().-]+$/.test(phone) && digits >= 7 && digits <= 15;
}

/** One outside call that cannot throw or hang: null when the other side does not answer in time */
async function reach(url: string, init: RequestInit, timeoutMs: number): Promise<Response | null> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    return null;
  }
}

/** 'down' when the check itself cannot be reached: the form then refuses, it never waves through */
async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<'ok' | 'refused' | 'down'> {
  if (!token) return 'refused';
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await reach('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body }, 6000);
  if (!res) return 'down';
  try {
    return ((await res.json()) as { success?: boolean }).success === true ? 'ok' : 'refused';
  } catch {
    return 'down';
  }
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
  const redirectTo = /^\/(?![\/\\])[^\s]*$/.test(requested) ? requested : '/contact/?sent=1#request-sent';
  const token = get('cf-turnstile-response');
  // Who filled in the form: a parent or guardian, or the student (only these two values)
  const enquirer = ['parent', 'student'].includes(get('enquirer')) ? (get('enquirer') as 'parent' | 'student') : undefined;
  // Where the visitor came from (shown in the staff email, always escaped, and kept with the portal copy)
  const page = get('page').slice(0, 300);
  const referrer = get('referrer').slice(0, 300);
  const campaign = get('campaign').slice(0, 300);
  const landing = get('landing').slice(0, 300);
  const latest = get('latest').slice(0, 300);
  // The page they were reading before the form, e.g. "Cadet College Test Preparation (/cadet-colleges-test/)"
  const reading = get('reading').slice(0, 200);
  // The form makes the reference once per page load; anything else gets a new one here
  const typedRef = get('ref');
  const enquiryId = isEnquiryId(typedRef) ? typedRef : newEnquiryId();

  const redirect = () =>
    new Response(null, { status: 303, headers: { location: redirectTo } });
  // Without JavaScript the visitor lands back on the contact page, at a note that says what to do.
  // The address alone shows the note (see ContactForm.astro): 'check' is something to correct,
  // 'failed' is our side.
  const fail = (kind: 'check' | 'failed', message: string, status: number) =>
    wantsJson
      ? json({ ok: false, error: message }, status)
      : new Response(null, { status: 303, headers: { location: `/contact/?error=${kind}#request-${kind}` } });
  const received = () => (wantsJson ? json({ ok: true, ref: enquiryId }) : redirect());

  // 1) Honeypot — pretend success, send nothing.
  if (honeypot) return wantsJson ? json({ ok: true }) : redirect();

  // 2) Basic validation.
  if (!name || !phone || !klass || !details) return fail('check', MESSAGES.missing, 400);
  if (!phoneLooksUsable(phone)) return fail('check', MESSAGES.phone, 400);

  // 3) Turnstile. Without its secret every request is refused: a missing setting must never let
  // the form through unchecked (audit 3.3.2)
  if (!env.TURNSTILE_SECRET) {
    console.error('contact: TURNSTILE_SECRET is not set, so the form refuses every request');
    return fail('failed', MESSAGES.paused, 503);
  }
  const verdict = await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('cf-connecting-ip'));
  if (verdict === 'down') {
    console.error('contact: the anti-spam check did not answer');
    return fail('failed', MESSAGES.checkDown, 503);
  }
  if (verdict !== 'ok') return fail('check', MESSAGES.verification, 400);

  if (!(env.RESEND_API_KEY && env.CONTACT_TO && env.CONTACT_FROM)) return fail('failed', MESSAGES.paused, 503);

  const mail = (message: unknown) =>
    reach('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify(message),
    }, 8000);
  const background = async (work: Promise<unknown>) => {
    if (context.waitUntil) context.waitUntil(work);
    else await work;
  };
  const portalBody = (emailFailed: boolean) =>
    laIntakeBody({ name, phone, email, klass, details, source, enquirer, page, referrer, campaign, landing, reading }, enquiryId, emailFailed);
  const portalOn = intakeSettings(env) !== null;

  // 4) Email via Resend.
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
      <p><strong>Was reading:</strong> ${escapeHtml(reading) || '—'}</p>
      <p><strong>Reference:</strong> ${enquiryId}</p>
      <p><strong>Portal copy:</strong> ${portalOn
        ? 'also sent to the admissions list in the portal. A second email follows only if that copy fails.'
        : 'NOT sent. The portal connection is not set up on the website, so this email is the only copy.'}</p>
    `;
  const sent = await mail({
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    ...(email ? { reply_to: email } : {}),
    subject: `Trial request — ${name}`,
    html,
  });

  if (!sent?.ok) {
    // The mail provider's own error text is for the log, not the visitor
    console.error('contact email failed', sent ? sent.status : 'no answer');
    // The portal copy is now the only copy: wait for it, and tell the visitor what really happened
    const copy = await sendToPortal(env, portalBody(true));
    return copy === 'accepted' ? received() : fail('failed', MESSAGES.notSent, 502);
  }

  // The same enquiry to the portal's admissions list. The visitor never waits for it. If it fails,
  // the office is told by a second email, so a missing portal record is never silent.
  await background(sendToPortal(env, portalBody(false)).then(async (copy) => {
    if (copy !== 'failed') return;
    const notice = await mail({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      subject: `Portal copy failed — Trial request — ${name}`,
      html: `<p>The website could not save this enquiry in the portal's admissions list.</p>
        <p><strong>Reference:</strong> ${enquiryId}</p>
        <p>Its details are in the email "Trial request — ${escapeHtml(name)}" sent just before this one. Please add it to the portal by hand.</p>`,
    });
    if (!notice?.ok) console.error('contact: portal-copy-failed notice not sent', enquiryId);
  }));

  // The family's acknowledgement, after the staff email went. The visitor never waits for it
  // and never sees it fail.
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254) {
    await background(mail(acknowledgementEmail(env.CONTACT_FROM, email, env.CONTACT_TO))
      .then((r) => { if (!r?.ok) console.error('contact acknowledgement failed', r ? r.status : 'no answer'); }));
  }

  // 5) Success.
  return received();
};
