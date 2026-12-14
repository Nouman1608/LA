// The copy of each enquiry sent to the school's portal. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laIntakeBody, newEnquiryId, sendToPortal, signIntakePass } from '../functions/_lib/portal-intake.ts';
import { onRequestPost } from '../functions/api/contact.ts';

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

async function submit(extraEnv, handler) {
  const data = new FormData();
  for (const [k, v] of Object.entries({ name: form.name, phone: form.phone, email: form.email, class: form.klass, details: form.details, source: form.source })) data.set(k, v);
  const request = new Request('https://learnersacademy.com.pk/api/contact', { method: 'POST', body: data, headers: { accept: 'application/json' } });
  const pending = [];
  let result;
  await withFetch(handler, async (calls) => {
    const response = await onRequestPost({ request, env: { RESEND_API_KEY: 'test-only', CONTACT_TO: 'office@example.test', CONTACT_FROM: 'web@example.test', ...extraEnv }, waitUntil: (p) => pending.push(p) });
    await Promise.all(pending);
    result = { status: response.status, calls };
  });
  return result;
}

test('the form sends the same email as before, then the portal copy, and a dead portal changes nothing', async () => {
  const ok = () => new Response('{}', { status: 200 });
  const without = await submit({}, ok);
  const withPortal = await submit(env, (url) => { if (url.startsWith(env.PORTAL_INTAKE_URL)) throw new Error('down'); return new Response('{}'); });
  assert.deepEqual([without.status, without.calls.length, withPortal.status], [200, 1, 200]);
  assert.equal(withPortal.calls[0].url, 'https://api.resend.com/emails');
  assert.equal(withPortal.calls[0].init.body, without.calls[0].init.body);
  assert.equal(withPortal.calls[1].url, env.PORTAL_INTAKE_URL);
});

test('a failed staff email still reaches the portal, and says so', async () => {
  const result = await submit(env, (url) => new Response('{}', { status: url.includes('resend') ? 500 : 201 }));
  assert.equal(result.status, 502);
  assert.equal(JSON.parse(result.calls[1].init.body).emailFailed, true);
});

test('without JavaScript, only a path on this site is a redirect target, and a failure shows no provider text', async () => {
  const post = async (redirect, resendStatus = 200) => {
    const data = new FormData();
    for (const [k, v] of Object.entries({ name: 'A', phone: '1', class: 'O Level', details: 'x', redirect })) data.set(k, v);
    const request = new Request('https://learnersacademy.com.pk/api/contact', { method: 'POST', body: data });
    let response;
    await withFetch(() => new Response('PROVIDER SECRET DETAIL', { status: resendStatus }), async () => {
      response = await onRequestPost({ request, env: { RESEND_API_KEY: 'k', CONTACT_TO: 'o@example.test', CONTACT_FROM: 'w@example.test' } });
    });
    return response;
  };
  assert.equal((await post('/thanks/')).headers.get('location'), '/thanks/');
  for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)'])
    assert.equal((await post(bad)).headers.get('location'), '/contact/?sent=1', bad);
  const failed = await post('', 500);
  assert.equal(failed.status, 502);
  assert.doesNotMatch(await failed.text(), /PROVIDER/);
});
