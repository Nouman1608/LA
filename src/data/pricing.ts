export interface PricingRegion {
  key: string;
  label: string;
  currency: string;
  igcse: string;
  alevel: string;
}

/**
 * The Pakistan fees, in rupees. The single source of truth: pages and posts still carry these
 * as typed text, so `npm test` runs scripts/check-prices.mjs, which fails if any "Rs" or "₨"
 * amount in src/ is not one of these, a worked example of them, or a listed outside fee.
 */
export const pkFees = {
  groupIgcse: 19000,
  groupALevel: 24000,
  oneToOneIgcse: 3500,
  oneToOneALevel: 4000,
  multiSubjectDiscount: 0.2, // from three subjects
  siblingDiscount: 0.1, // up to two siblings
  juniorDiscountFrom: 3, // 20% off (multiSubjectDiscount) from three subjects, on campus and online (owner, 26 Dec 2026)
  junior: 15000, // Junior Campus, per subject (see site.ts); online Junior classes (Grades 6-8) too (owner, 16 Dec 2026)
  entryTestPrep: 15000, // Aitchison and cadet-college entry-test preparation, per subject (owner, 16 Dec 2026)
  entryTestPrepDiscountFrom: 3, // 20% off (multiSubjectDiscount) from three subjects
  sat: 5000, // SAT preparation, per one-hour class, as the SAT page has always stated it
} as const;

/** "₨ 15,000": a fee as the pages write it */
export const rupees = (n: number): string => `₨ ${n.toLocaleString('en-US')}`;

/** The entry-test preparation offer, worded once for the Aitchison and cadet-college pages */
export const entryTestPrepOffer = (): string => {
  const one = pkFees.entryTestPrep;
  const three = one * pkFees.entryTestPrepDiscountFrom;
  const discounted = Math.round(three * (1 - pkFees.multiSubjectDiscount));
  return `${rupees(one)} per subject per month, live in small groups. Taking three subjects saves 20%: ${rupees(discounted)} a month instead of ${rupees(three)}. The first class is a free trial class.`;
};

/** The multi-subject saving on junior classes, in one sentence */
export const juniorDiscountOffer = (): string => {
  const full = pkFees.junior * pkFees.juniorDiscountFrom;
  const discounted = Math.round(full * (1 - pkFees.multiSubjectDiscount));
  return `Taking ${pkFees.juniorDiscountFrom} or more subjects saves 20%: ${pkFees.juniorDiscountFrom} subjects come to ${rupees(discounted)} a month instead of ${rupees(full)}.`;
};

/** Per-subject, per-month fees by region. First entry is the default. */
export const regions: PricingRegion[] = [
  { key: 'pk', label: 'Pakistan', currency: '₨', igcse: '19,000', alevel: '24,000' },
  { key: 'sa', label: 'Saudi', currency: 'SAR', igcse: '270', alevel: '330' },
  { key: 'ae', label: 'UAE', currency: 'AED', igcse: '270', alevel: '330' },
  { key: 'qa', label: 'Qatar', currency: 'QAR', igcse: '270', alevel: '330' },
  { key: 'kw', label: 'Kuwait', currency: 'KWD', igcse: '22.500', alevel: '27.500' },
  { key: 'bh', label: 'Bahrain', currency: 'BHD', igcse: '27.500', alevel: '33.500' },
  { key: 'om', label: 'Oman', currency: 'OMR', igcse: '28.000', alevel: '34.000' },
  { key: 'uk', label: 'UK', currency: '£', igcse: '60', alevel: '75' },
  { key: 'eu', label: 'Europe', currency: '€', igcse: '70', alevel: '90' },
];
