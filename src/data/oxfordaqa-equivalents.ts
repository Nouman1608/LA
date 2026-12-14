// AQA (UK) entry code -> the OxfordAQA International specification that AQA names as its
// equivalent. Source checked on 14 December 2026: AQA, "Entry restrictions for international centres".
export const AQA_RESTRICTIONS_URL = 'https://filestore.aqa.org.uk/subjects/AQA-ENTRY-RESTRICTIONS-OXFORDAQA.PDF';

export const oxfordAqaEquivalent: Record<string, string> = {
  // GCSE
  '8461': '9201',
  '8462': '9202',
  '8463': '9203',
  '8132': '9225',
  '8136': '9214',
  '8300': '9260',
  '8700': '9270',
  // AS and A Level
  '7127': '9615',
  '7132': '9625',
  // AQA's list still names 7131/7132 for Business. 7138 (first taught September 2026) is the
  // replacement for 7132, so it is mapped to the same OxfordAQA code at the owner's request.
  '7138': '9625',
  '7136': '9640',
  '7357': '9660',
  '7402': '9610',
  '7405': '9620',
  '7408': '9630',
  '7517': '9645',
  '7702': '9670',
};
