// AQA (UK) entry code -> the OxfordAQA International specification that AQA names as its
// equivalent. Source re-checked on 26 December 2026: AQA, "AQA entry restrictions for
// international centres" (© 2024). Each OxfordAQA code was also checked on oxfordaqa.com that day.
export const AQA_RESTRICTIONS_URL = 'https://filestore.aqa.org.uk/subjects/AQA-ENTRY-RESTRICTIONS-OXFORDAQA.PDF';

// AQA: "You can only become a private candidate with us in the UK. Exams are not available for
// private candidates to sit outside the UK." Read on 26 December 2026.
export const AQA_PRIVATE_CANDIDATES_URL = 'https://www.aqa.org.uk/student-and-parent-support/private-candidates';

export const oxfordAqaEquivalent: Record<string, string> = {
  // GCSE
  '8461': '9201',
  '8462': '9202',
  '8463': '9203',
  '8132': '9225',
  '8136': '9214',
  // OxfordAQA is replacing 9260 with 9233 for courses starting from September 2027.
  '8300': '9260',
  '8700': '9270',
  '8182': '9218',
  // AS and A Level
  '7127': '9615',
  // 9625 has its last A-level exams in May/June 2027, the same summer as AQA 7132.
  '7132': '9625',
  '7136': '9640',
  // OxfordAQA is replacing 9660 with 9760 for courses starting from September 2027.
  '7357': '9660',
  '7402': '9610',
  '7405': '9620',
  '7408': '9630',
  '7517': '9645',
  '7702': '9670',
  '7182': '9685',
};

// OxfordAQA specifications in the same subject that AQA's notice does not list (AQA does not say
// it restricts entries because of them). Read on oxfordaqa.com on 26 December 2026.
export const oxfordAqaSameSubject: Record<string, string> = {
  // AQA's notice lists 7131/7132 against 9625. 7138 (first A-level exams 2028) replaces 7132,
  // and OxfordAQA's own replacement for 9625 is 9725 (first A-level exams May/June 2028).
  '7138': '9725',
  // First teaching September 2026, first exams May/June 2028.
  '8192': '9292',
  '8145': '9245',
  // First teaching September 2026, first A-level exams May/June 2028.
  '7192': '9690',
};

// The OxfordAQA specifications above that are not among the courses we teach. We teach the same
// subjects as with Edexcel, where OxfordAQA offers them, and Computer Science (owner, 26 December 2026).
export const oxfordAqaNotTaught = new Set(['9225', '9670', '9292', '9690', '9218', '9685']);
