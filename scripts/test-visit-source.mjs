// Where an enquiry came from must survive moving between pages. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextVisit } from '../src/scripts/visit-source.ts';

const site = 'https://learnersacademy.com.pk';
const landing = nextVisit(null, `${site}/a-levels/cambridge/chemistry/?utm_source=facebook&utm_campaign=jan`, 'https://m.facebook.com/');

test('a tagged landing on a deep page survives the walk to the contact page', () => {
  const later = nextVisit(landing, `${site}/contact/?course=Chemistry`, `${site}/a-levels/cambridge/chemistry/`);
  assert.deepEqual(later.first, { landing: '/a-levels/cambridge/chemistry/', referrer: 'https://m.facebook.com/', campaign: 'utm_source=facebook&utm_campaign=jan' });
  assert.deepEqual(later.latest, later.first);
});

test('a second arrival changes the latest touch and keeps the first', () => {
  const back = nextVisit(landing, `${site}/pricing/`, 'https://www.google.com/');
  assert.equal(back.first.campaign, 'utm_source=facebook&utm_campaign=jan');
  assert.deepEqual(back.latest, { landing: '/pricing/', referrer: 'https://www.google.com/', campaign: '' });
});

test('an untagged direct visit records the landing page only', () => {
  assert.deepEqual(nextVisit(null, `${site}/sat/`, '').first, { landing: '/sat/', referrer: '', campaign: '' });
});
