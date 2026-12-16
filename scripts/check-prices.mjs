// Fails if a rupee amount typed anywhere in src/ is not a known fee. Run: npm test
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pkFees } from '../src/data/pricing.ts';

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
// Fees that are not ours: Aitchison College's application fees, cadet colleges' registration fees
for (const outside of [60000, 30000, 5000, 7000]) allowed.add(outside);

const found = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(astro|ts|md|mdx)$/.test(name)) {
      readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
        for (const m of line.matchAll(/(?:Rs\.? ?|₨ ?)(\d{1,3}(?:,\d{3})+|\d{4,})/g)) {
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
