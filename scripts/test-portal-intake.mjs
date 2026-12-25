// The copy of each enquiry sent to the school's portal. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laIntakeBody, newEnquiryId, sendToPortal, signIntakePass } from '../functions/_lib/portal-intake.ts';
import { onRequestPost, phoneLooksUsable } from '../functions/api/contact.ts';

// The same secret, pass and body are in the portal's own test (scripts/test-lead-intake.cjs):
// what this site signs and sends, the portal must accept.
const SECRET = 'not-a-secret-only-for-the-signature-test-0123';
const PASS = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ3ZWItbGEiLCJhdWQiOiJsZWFkLWludGFrZSIsImp0aSI6IkxBLTI2MTIxNC00SFQ5V1EiLCJpYXQiOjE3OTcyMDY0MDAsImV4cCI6MTc5NzIwNjQ2MH0.aIshRCFHsDBaljS1ESI2sS3p3Kvcyq0iM_Rb2yvA_WY';
const BODY = '{"enquiryId":"LA-261214-4HT9WQ","site":"la","kind":"trial","submittedAt":"2026-12-14T00:00:00.000Z","name":"Synthetic Parent","phone":"0300 1234567","phoneCodeMissing":true,"email":"family@example.test","level":"O Level","message":"Chemistry","source":{"page":"contact-page"}}';
const env = { PORTAL_INTAKE_URL: 'https://portal.example.test/api/intake/leads', PORTAL_INTAKE_SECRET: SECRET };
const form = { name: 'Synthetic Parent', phone: '0300 1234567', email: 'family@example.test', klass: 'O Level', details: 'Chemistry', source: 'contact-page' };

test('the pass and the body are exactly what the portal expects', async () => {
  assert.equal(await signIntakePass(SECRET, 'LA-261214-4HT9WQ', Date.parse('2026-12-14T00:00:00Z') / 1000), PASS);
  assert.equal(JSON.stringify(laIntakeBody(form, 'LA-261214-4HT9WQ', false, new Date('2026-12-14T00:00:00Z'))), BODY);
  assert.match(newEnquiryId(new Date('2026-12-14T00:00:00Z')), /^LA-261214-[2-9A-HJ-NP-Z]{6}$/);
});

async function withFetch(handler, run) {
  const original = globalThis.fetch;
  const originalError = console.error;
  const calls = [];
  console.error = () => {};
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return handler(String(url)); };
  try { await run(calls); } finally { globalThis.fetch = original; console.error = originalError; }
}

test('nothing is sent until both settings exist', async () => {
  await withFetch(() => new Response('{}'), async (calls) => {
    for (const off of [{}, { PORTAL_INTAKE_URL: env.PORTAL_INTAKE_URL }, { PORTAL_INTAKE_SECRET: SECRET }, { ...env, PORTAL_INTAKE_SECRET: 'short' }]) {
      await sendToPortal(off, laIntakeBody(form, newEnquiryId(), false));
    }
    assert.equal(calls.length, 0);
  });
});

test('a portal that is down is tried twice and never throws; a refusal is not retried', async () => {
  for (const [handler, attempts] of [[() => { throw new Error('down'); }, 2], [() => new Response('', { status: 502 }), 2], [() => new Response('', { status: 401 }), 1]]) {
    await withFetch(handler, async (calls) => {
      await sendToPortal(env, laIntakeBody(form, newEnquiryId(), false));
      assert.equal(calls.length, attempts);
    });
  }
});

// The anti-spam check is always configured in these tests and always answers yes; its own call is
// left out of `calls`, so each test sees only the emails and the portal copy
const passVerification = (handler) => (url) => url.startsWith('https://challenges.cloudflare.com/') ? new Response('{"success":true}') : handler(url);
const withoutVerification = (calls) => calls.filter((c) => !c.url.startsWith('https://challenges.cloudflare.com/'));
// The calls to one address, in order (the staff email and the acknowledgement share the mail address)
const to = (calls, url) => calls.filter((c) => c.url.startsWith(url));
const MAIL = 'https://api.resend.com/emails';

async function submit(extraEnv, handler, fields = {}) {
  const data = new FormData();
  for (const [k, v] of Object.entries({ name: form.name, phone: form.phone, email: form.email, class: form.klass, details: form.details, source: form.source, 'cf-turnstile-response': 'token', ...fields })) data.set(k, v);
  const request = new Request('https://learnersacademy.com.pk/api/contact', { method: 'POST', body: data, headers: { accept: 'application/json' } });
  const pending = [];
  let result;
  await withFetch(passVerification(handler), async (calls) => {
    const response = await onRequestPost({ request, env: { TURNSTILE_SECRET: 'test-only', RESEND_API_KEY: 'test-only', CONTACT_TO: 'office@example.test', CONTACT_FROM: 'web@example.test', ...extraEnv }, waitUntil: (p) => pending.push(p) });
    await Promise.all(pending);
    result = { status: response.status, calls: withoutVerification(calls), body: await response.clone().text() };
  });
  return result;
}

// The staff email without its "Portal copy" line, which says whether the portal is connected
const staffHtml = (call) => JSON.parse(call.init.body).html.replace(/<p><strong>Portal copy:[^]*?<\/p>/, '');
const REF = 'LA-261226-ABCDEF';

test('the form sends the staff email, then the portal copy, then the family\'s acknowledgement; a dead portal is not silent', async () => {
  const ok = () => new Response('{}', { status: 200 });
  const without = await submit({}, ok, { ref: REF });
  const withPortal = await submit(env, (url) => { if (url.startsWith(env.PORTAL_INTAKE_URL)) throw new Error('down'); return new Response('{}'); }, { ref: REF });
  assert.deepEqual([without.status, without.calls.length, withPortal.status], [200, 2, 200]);
  assert.equal(withPortal.calls[0].url, MAIL);
  assert.equal(staffHtml(withPortal.calls[0]), staffHtml(without.calls[0]));
  // The staff email says whether a portal copy exists at all
  assert.match(JSON.parse(without.calls[0].init.body).html, /Portal copy:<\/strong> NOT sent/);
  assert.match(JSON.parse(withPortal.calls[0].init.body).html, /Portal copy:<\/strong> also sent/);
  assert.equal(to(withPortal.calls, env.PORTAL_INTAKE_URL).length, 2); // tried twice: it is down
  // The visitor still sees success (the staff email went), and the office gets a second email
  // naming the reference, with nothing the visitor typed except the name already in the subject
  const notice = to(withPortal.calls, MAIL).map((c) => JSON.parse(c.init.body)).find((m) => m.subject.startsWith('Portal copy failed'));
  assert.ok(notice.html.includes(REF));
  for (const typed of [form.details, form.phone, form.email]) assert.ok(!notice.html.includes(typed), typed);
  assert.equal(JSON.parse(withPortal.body).ref, REF);
  // The acknowledgement goes to the family, replies reach the office, and repeats nothing typed
  const ack = JSON.parse(to(without.calls, MAIL)[1].init.body);
  assert.deepEqual([ack.to, ack.reply_to], [[form.email], 'office@example.test']);
  for (const typed of [form.name, form.details, form.phone]) assert.ok(!ack.html.includes(typed), typed);
});

test('no acknowledgement without an email address, or when the staff email failed', async () => {
  const noEmail = await submit({}, () => new Response('{}'), { email: '' });
  assert.deepEqual([noEmail.status, noEmail.calls.length], [200, 1]);
  const failed = await submit({}, () => new Response('{}', { status: 500 }));
  assert.deepEqual([failed.status, failed.calls.length], [502, 1]);
});

test('a failed staff email still reaches the portal, and the visitor is told the truth', async () => {
  // The portal saved it: the request was received, whatever happened to the email
  for (const mailDown of [(url) => new Response('{}', { status: url.includes('resend') ? 500 : 201 }), (url) => { if (url.includes('resend')) throw new Error('down'); return new Response('{}', { status: 201 }); }]) {
    const result = await submit(env, mailDown, { ref: REF });
    assert.equal(result.status, 200);
    assert.equal(JSON.parse(result.body).ref, REF);
    assert.equal(JSON.parse(to(result.calls, env.PORTAL_INTAKE_URL)[0].init.body).emailFailed, true);
    assert.equal(to(result.calls, MAIL).length, 1); // no acknowledgement and no notice: mail is what failed
  }
  // Neither went: only then is the visitor told it was not sent
  const neither = await submit(env, () => new Response('{}', { status: 500 }));
  assert.equal(neither.status, 502);
  assert.match(JSON.parse(neither.body).error, /WhatsApp or call us/);
});

test('pressing the button again sends the same reference, so the portal keeps one record', async () => {
  const mailDownOnce = (url) => new Response('{}', { status: url.includes('resend') ? 500 : 201 });
  const first = await submit(env, mailDownOnce, { ref: REF });
  const second = await submit(env, () => new Response('{}', { status: 201 }), { ref: REF });
  const ids = [first, second].map((r) => JSON.parse(to(r.calls, env.PORTAL_INTAKE_URL)[0].init.body).enquiryId);
  assert.deepEqual(ids, [REF, REF]);
  // A reference in any other shape is replaced, never passed on
  const odd = await submit(env, () => new Response('{}'), { ref: 'LA-<script>' });
  assert.match(JSON.parse(to(odd.calls, env.PORTAL_INTAKE_URL)[0].init.body).enquiryId, /^LA-\d{6}-[2-9A-HJ-NP-Z]{6}$/);
});

test('where the enquiry came from goes to the portal as well as the staff email', async () => {
  const result = await submit(env, () => new Response('{}'), { page: '/contact/', referrer: 'https://www.google.com/', campaign: 'utm_source=facebook', landing: '/cadet-colleges-test/', reading: 'Cadet College Test Preparation (/cadet-colleges-test/)' });
  assert.deepEqual(JSON.parse(to(result.calls, env.PORTAL_INTAKE_URL)[0].init.body).source, {
    page: 'contact-page', course: 'Cadet College Test Preparation (/cadet-colleges-test/)',
    path: '/contact/', referrer: 'https://www.google.com/', campaign: 'utm_source=facebook', landing: '/cadet-colleges-test/',
  });
  assert.match(JSON.parse(result.calls[0].init.body).html, /Was reading:<\/strong> Cadet College Test Preparation/);
});

test('a phone number is digits and separators only; anything else is refused before any outside call', async () => {
  for (const good of ['0300 1234567', '+92 300 1234567', '+971 (50) 123-4567', '0044.20.7946.0958']) assert.ok(phoneLooksUsable(good), good);
  for (const bad of ['abc', '12345', '0300 1234567 call me', '1'.repeat(16), '']) assert.ok(!phoneLooksUsable(bad), bad);
  const result = await submit(env, () => new Response('{}'), { phone: 'abc' });
  assert.deepEqual([result.status, result.calls.length], [400, 0]);
  assert.match(JSON.parse(result.body).error, /phone number/);
});

test('an outside service that does not answer gets a clear answer, never a crash', async () => {
  const post = async (handler) => {
    const data = new FormData();
    for (const [k, v] of Object.entries({ name: form.name, phone: form.phone, class: form.klass, details: form.details, 'cf-turnstile-response': 'token' })) data.set(k, v);
    const request = new Request('https://learnersacademy.com.pk/api/contact', { method: 'POST', body: data, headers: { accept: 'application/json' } });
    let response; let seen;
    await withFetch(handler, async (calls) => {
      response = await onRequestPost({ request, env: { TURNSTILE_SECRET: 'k', RESEND_API_KEY: 'k', CONTACT_TO: 'o@example.test', CONTACT_FROM: 'w@example.test' } });
      seen = calls.length;
    });
    return { status: response.status, error: JSON.parse(await response.text()).error, seen };
  };
  // The anti-spam check is down, or answers with something that is not its usual reply: refused, nothing sent
  for (const down of [() => { throw new Error('down'); }, () => new Response('<html>busy</html>', { status: 502 })]) {
    const result = await post(down);
    assert.deepEqual([result.status, result.seen], [503, 1]);
    assert.match(result.error, /anti-spam check is not answering/);
  }
  // The mail service is down and there is no portal: told so, with the phone number
  const mailDown = await post((url) => { if (url.includes('resend')) throw new Error('down'); return new Response('{"success":true}'); });
  assert.equal(mailDown.status, 502);
  assert.match(mailDown.error, /WhatsApp or call us/);
});

test('without the anti-spam secret every request is refused, and nothing is sent', async () => {
  const result = await submit({ TURNSTILE_SECRET: '' }, () => new Response('{}'));
  assert.deepEqual([result.status, result.calls.length], [503, 0]);
  assert.match(JSON.parse(result.body).error, /WhatsApp or call us/);
});

test('who filled in the form reaches the staff email and the portal; any other value is dropped', async () => {
  const parent = await submit(env, () => new Response('{}'), { enquirer: 'parent' });
  assert.match(JSON.parse(parent.calls[0].init.body).html, /Filled in by:<\/strong> A parent or guardian/);
  assert.equal(JSON.parse(to(parent.calls, env.PORTAL_INTAKE_URL)[0].init.body).enquirer, 'parent');
  const odd = await submit(env, () => new Response('{}'), { enquirer: '<b>x</b>' });
  assert.equal(JSON.parse(to(odd.calls, env.PORTAL_INTAKE_URL)[0].init.body).enquirer, undefined);
  assert.match(JSON.parse(odd.calls[0].init.body).html, /Filled in by:<\/strong> Not said/);
});

test('without JavaScript, only a path on this site is a redirect target, and a failure shows no provider text', async () => {
  const post = async (redirect, resendStatus = 200, fields = {}) => {
    const data = new FormData();
    for (const [k, v] of Object.entries({ name: 'A', phone: '0300 1234567', class: 'O Level', details: 'x', redirect, ...fields })) data.set(k, v);
    data.set('cf-turnstile-response', 'token');
    const request = new Request('https://learnersacademy.com.pk/api/contact', { method: 'POST', body: data });
    let response;
    await withFetch(passVerification(() => new Response('PROVIDER SECRET DETAIL', { status: resendStatus })), async () => {
      response = await onRequestPost({ request, env: { TURNSTILE_SECRET: 'k', RESEND_API_KEY: 'k', CONTACT_TO: 'o@example.test', CONTACT_FROM: 'w@example.test' } });
    });
    return response;
  };
  assert.equal((await post('/thanks/')).headers.get('location'), '/thanks/');
  for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)'])
    assert.equal((await post(bad)).headers.get('location'), '/contact/?sent=1#request-sent', bad);
  // A failure lands back on the contact page at a note that says what to do, not on a bare error
  const failed = await post('', 500);
  assert.deepEqual([failed.status, failed.headers.get('location')], [303, '/contact/?error=failed#request-failed']);
  assert.doesNotMatch(await failed.text(), /PROVIDER/);
  const missing = await post('', 200, { details: '' });
  assert.deepEqual([missing.status, missing.headers.get('location')], [303, '/contact/?error=check#request-check']);
});
