// Fails if a rupee amount typed anywhere in src/ is not a known fee. Run: npm test
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pkFees, regions } from '../src/data/pricing.ts';

const fees = [pkFees.groupIgcse, pkFees.groupALevel];
const allowed = new Set([...fees, pkFees.oneToOneIgcse, pkFees.oneToOneALevel, pkFees.junior, pkFees.entryTestPrep]);
// Entry-test preparation: 20% off from three subjects
allowed.add(pkFees.entryTestPrep * pkFees.entryTestPrepDiscountFrom);
allowed.add(Math.round(pkFees.entryTestPrep * pkFees.entryTestPrepDiscountFrom * (1 - pkFees.multiSubjectDiscount)));
for (const fee of fees) {
  for (const subjects of [2, 3, 4]) {
    const full = fee * subjects;
    allowed.add(full);
    allowed.add(Math.round(full * (1 - pkFees.multiSubjectDiscount)));
    allowed.add(Math.round(full * (1 - pkFees.multiSubjectDiscount - pkFees.siblingDiscount)));
  }
}
allowed.add(Math.round(pkFees.junior * 2 * (1 - pkFees.multiSubjectDiscount)));
allowed.add(Math.round(pkFees.junior * 3 * (1 - pkFees.multiSubjectDiscount)));
allowed.add(pkFees.junior * 2);
allowed.add(pkFees.junior * 3);
allowed.add(pkFees.sat);
// Fees that are not ours: Aitchison College's application fees, cadet colleges' registration fees,
// IBCC's equivalence fees (normal and urgent)
for (const outside of [60000, 30000, 5000, 7000, 6000, 12000]) allowed.add(outside);

const found = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(astro|ts|md|mdx)$/.test(name)) {
      readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
        for (const m of line.matchAll(/(?:Rs\.? ?|₨ ?|PKR ?)(\d{1,3}(?:,\d{3})+|\d{4,})/g)) {
          const amount = Number(m[1].replace(/,/g, ''));
          if (!allowed.has(Math.round(amount))) found.push(`${path}:${i + 1}  ${m[0]}`);
        }
      });
    }
  }
};
walk('src');
if (found.length) {
  console.error(`Rupee amounts that are not in src/data/pricing.ts:\n${found.join('\n')}`);
  process.exit(1);
}
console.log('All rupee amounts match src/data/pricing.ts');

// The other currencies (audit 3.3.7): every "SAR 270", "£60" or "€70" typed in src/ must be one of
// that region's fees in src/data/pricing.ts, a worked multi-subject example of them, or a listed
// outside price (what other tutors charge, quoted for comparison).
const OUTSIDE = { '£': [30, 50, 150], '€': [25, 40] };
const foreign = new Map();
for (const region of regions.filter((r) => r.key !== 'pk')) {
  const ok = foreign.get(region.currency) ?? new Set();
  for (const fee of [Number(region.igcse), Number(region.alevel)]) {
    ok.add(fee);
    for (const subjects of [2, 3, 4]) {
      ok.add(fee * subjects);
      ok.add(Math.round(fee * subjects * (1 - pkFees.multiSubjectDiscount) * 1000) / 1000);
    }
  }
  for (const outside of OUTSIDE[region.currency] ?? []) ok.add(outside);
  foreign.set(region.currency, ok);
}
const codes = [...foreign.keys()].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const pattern = new RegExp(`(?:(${codes}) ?(\\d[\\d,]*(?:\\.\\d+)?)|(\\d[\\d,]*(?:\\.\\d+)?) ?(${codes})\\b)`, 'g');
const foreignFound = [];
const walkForeign = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkForeign(path);
    else if (/\.(astro|ts|md|mdx)$/.test(name) && !path.endsWith(join('data', 'pricing.ts'))) {
      readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
        for (const m of line.matchAll(pattern)) {
          const currency = m[1] ?? m[4];
          const amount = Number((m[2] ?? m[3]).replace(/,/g, ''));
          if (!foreign.get(currency)?.has(Math.round(amount * 1000) / 1000)) foreignFound.push(`${path}:${i + 1}  ${m[0]}`);
        }
      });
    }
  }
};
walkForeign('src');
if (foreignFound.length) {
  console.error(`Prices in other currencies that are not in src/data/pricing.ts:\n${foreignFound.join('\n')}`);
  process.exit(1);
}
console.log(`All ${[...foreign.keys()].join(', ')} amounts match src/data/pricing.ts`);
