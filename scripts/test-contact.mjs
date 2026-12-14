// The enquiry form's server side: what it accepts, cuts, refuses and tells staff. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/contact.ts';

const ENV = { RESEND_API_KEY: 'test-only', CONTACT_TO: 'office@example.test', CONTACT_FROM: 'web@example.test' };
const FIELDS = { name: 'Synthetic Parent', phone: '0300 1234567', email: 'family@example.test', class: 'O Level', details: 'Chemistry', source: 'contact-page' };

/** Submits the form with the outside world replaced: `reply(url)` answers the mail and anti-bot services. */
async function submit({ fields = {}, env = {}, headers = { accept: 'application/json' }, reply = () => new Response('{}') } = {}) {
  const data = new FormData();
  for (const [k, v] of Object.entries({ ...FIELDS, ...fields })) data.set(k, v);
  const request = new Request('https://learnersacademy.com.pk/api/contact', { method: 'POST', body: data, headers });
  const original = { fetch: globalThis.fetch, error: console.error };
  const calls = [];
  console.error = () => {};
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return reply(String(url)); };
  try {
    const response = await onRequestPost({ request, env: { ...ENV, ...env } });
    const emailCall = calls.find((c) => c.url.includes('resend'));
    return { response, calls, email: emailCall ? JSON.parse(emailCall.init.body) : null };
  } finally {
    globalThis.fetch = original.fetch;
    console.error = original.error;
  }
}

test('after a no-JS submission the visitor only ever goes to a page on this site', async () => {
  for (const redirect of ['https://elsewhere.example/', '//elsewhere.example/', '/\\elsewhere.example', 'elsewhere']) {
    const sent = await submit({ fields: { redirect }, headers: {} });
    assert.deepEqual([sent.response.status, sent.response.headers.get('location')], [303, '/contact/?sent=1']);
    // The hidden-field trap answers the same way, and sends nothing.
    const trapped = await submit({ fields: { redirect, hp_check: 'x' }, headers: {} });
    assert.deepEqual([trapped.response.headers.get('location'), trapped.calls.length], ['/contact/?sent=1', 0]);
  }
  const own = await submit({ fields: { redirect: '/sat/?sent=1' }, headers: {} });
  assert.equal(own.response.headers.get('location'), '/sat/?sent=1');
});

test('long answers are cut, not refused; an oversized request is refused', async () => {
  const { response, email } = await submit({ fields: { name: 'N'.repeat(1000), details: 'D'.repeat(9000) } });
  assert.equal(response.status, 200);
  assert.equal(email.subject.match(/N+/)[0].length, 200);
  assert.equal(email.html.match(/D{2,}/)[0].length, 5000);

  const huge = await submit({ headers: { accept: 'application/json', 'content-length': String(200 * 1024) } });
  assert.deepEqual([huge.response.status, huge.calls.length], [413, 0]);
});

test('the anti-bot check: passed sends, failed refuses, missing secret sends and says so', async () => {
  const check = (success) => (url) => new Response(JSON.stringify(url.includes('siteverify') ? { success } : {}));
  const fields = { 'cf-turnstile-response': 'token' };

  const passed = await submit({ fields, env: { TURNSTILE_SECRET: 'secret' }, reply: check(true) });
  assert.equal(passed.response.status, 200);
  assert.doesNotMatch(passed.email.subject + passed.email.html, /bot/i);

  const failed = await submit({ fields, env: { TURNSTILE_SECRET: 'secret' }, reply: check(false) });
  assert.deepEqual([failed.response.status, failed.email], [400, null]);

  const off = await submit({ fields });
  assert.equal(off.response.status, 200);
  assert.match(off.email.subject, /\[not bot-checked\]$/);
  assert.match(off.email.html, /TURNSTILE_SECRET is missing/);
});

test('the staff email says where the enquiry came from', async () => {
  const { email } = await submit({
    fields: { page: '/contact/?level=IGCSE', from: '/igcse/cambridge/chemistry/', landing: '/blog/a-guide/ (arrived from https://www.google.com/)', campaign: 'source: facebook' },
  });
  for (const text of ['Form on page:</strong> /contact/?level=IGCSE', 'Page before that:</strong> /igcse/cambridge/chemistry/', 'First page of this visit:</strong> /blog/a-guide/', 'Campaign:</strong> source: facebook']) {
    assert.ok(email.html.includes(text), text);
  }

  // No script ran in the browser: the page comes from the Referer header, and only from this site.
  const noScript = await submit({ headers: { referer: 'https://learnersacademy.com.pk/sat/?x=1' } });
  assert.ok(noScript.email.html.includes('Form on page:</strong> /sat/?x=1'));
  const elsewhere = await submit({ headers: { referer: 'https://elsewhere.example/page' } });
  assert.doesNotMatch(elsewhere.email.html, /Where this enquiry came from/);

  // Whatever is typed into those fields is shown as text, never as markup.
  const markup = await submit({ fields: { page: '<img src=x onerror=1>' } });
  assert.ok(markup.email.html.includes('&lt;img src=x onerror=1&gt;') && !markup.email.html.includes('<img'));
});

test('when the staff email fails, the visitor is told to WhatsApp, without the mail service’s wording', async () => {
  for (const headers of [{}, { accept: 'application/json' }]) {
    const { response } = await submit({ headers, reply: () => new Response('provider detail', { status: 500 }) });
    const shown = await response.text();
    assert.equal(response.status, 502);
    assert.ok(shown.includes('WhatsApp') && !shown.includes('provider detail'));
  }
});
