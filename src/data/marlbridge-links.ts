/**
 * Links from Learners Academy subject pages to the matching free syllabus page
 * on marlbridge.com (Learners Academy's international sister site).
 *
 * Key: this site's page path without slashes ("igcse/cambridge/physics",
 * "subjects/chemistry"). Value: the Marlbridge path. Only pages that exist and
 * are indexable on Marlbridge (listed in its sitemap on 24 Sep 2026) are here,
 * so a page with no entry shows no link.
 */
export const MARLBRIDGE_ORIGIN = 'https://marlbridge.com';

export const MARLBRIDGE_PAGES: Record<string, string> = {
  'a-levels/aqa/accounting': '/boards/aqa/a-level/accounting/',
  'a-levels/aqa/biology': '/boards/aqa/a-level/biology/',
  'a-levels/aqa/business': '/boards/aqa/a-level/business/',
  'a-levels/aqa/chemistry': '/boards/aqa/a-level/chemistry/',
  'a-levels/aqa/computer-science': '/boards/aqa/a-level/computer-science/',
  'a-levels/aqa/economics': '/boards/aqa/a-level/economics/',
  'a-levels/aqa/english-language': '/boards/aqa/a-level/english-language/',
  'a-levels/aqa/law': '/boards/aqa/a-level/law/',
  'a-levels/aqa/mathematics': '/boards/aqa/a-level/mathematics/',
  'a-levels/aqa/physics': '/boards/aqa/a-level/physics/',
  'a-levels/aqa/psychology': '/boards/aqa/a-level/psychology/',
  'a-levels/aqa/sociology': '/boards/aqa/a-level/sociology/',
  'a-levels/cambridge/accounting': '/boards/cambridge/a-level/accounting/',
  'a-levels/cambridge/biology': '/boards/cambridge/a-level/biology/',
  'a-levels/cambridge/business': '/boards/cambridge/a-level/business/',
  'a-levels/cambridge/chemistry': '/boards/cambridge/a-level/chemistry/',
  'a-levels/cambridge/computer-science': '/boards/cambridge/a-level/computer-science/',
  'a-levels/cambridge/economics': '/boards/cambridge/a-level/economics/',
  'a-levels/cambridge/english-language': '/boards/cambridge/a-level/english-language/',
  'a-levels/cambridge/ict': '/boards/cambridge/a-level/ict/',
  'a-levels/cambridge/law': '/boards/cambridge/a-level/law/',
  'a-levels/cambridge/mathematics': '/boards/cambridge/a-level/mathematics/',
  'a-levels/cambridge/physics': '/boards/cambridge/a-level/physics/',
  'a-levels/cambridge/psychology': '/boards/cambridge/a-level/psychology/',
  'a-levels/cambridge/sociology': '/boards/cambridge/a-level/sociology/',
  'a-levels/cambridge/world-history': '/boards/cambridge/a-level/world-history/',
  'a-levels/edexcel/accounting': '/boards/edexcel/a-level/accounting/',
  'a-levels/edexcel/biology': '/boards/edexcel/a-level/biology/',
  'a-levels/edexcel/business': '/boards/edexcel/a-level/business/',
  'a-levels/edexcel/chemistry': '/boards/edexcel/a-level/chemistry/',
  'a-levels/edexcel/economics': '/boards/edexcel/a-level/economics/',
  'a-levels/edexcel/law': '/boards/edexcel/a-level/law/',
  'a-levels/edexcel/mathematics': '/boards/edexcel/a-level/mathematics/',
  'a-levels/edexcel/physics': '/boards/edexcel/a-level/physics/',
  'a-levels/edexcel/urdu-language': '/boards/edexcel/a-level/urdu-language/',
  'a-levels/oxfordaqa/computer-science': '/boards/oxfordaqa/a-level/computer-science/',
  'igcse/aqa/biology': '/boards/aqa/gcse/biology/',
  'igcse/aqa/business': '/boards/aqa/gcse/business/',
  'igcse/aqa/chemistry': '/boards/aqa/gcse/chemistry/',
  'igcse/aqa/economics': '/boards/aqa/gcse/economics/',
  'igcse/aqa/english-language': '/boards/aqa/gcse/english-language/',
  'igcse/aqa/mathematics': '/boards/aqa/gcse/mathematics/',
  'igcse/aqa/physics': '/boards/aqa/gcse/physics/',
  'igcse/aqa/psychology': '/boards/aqa/gcse/psychology/',
  'igcse/aqa/sociology': '/boards/aqa/gcse/sociology/',
  'igcse/aqa/world-history': '/boards/aqa/gcse/world-history/',
  'igcse/cambridge/accounting': '/boards/cambridge/igcse/accounting/',
  'igcse/cambridge/biology': '/boards/cambridge/igcse/biology/',
  'igcse/cambridge/business': '/boards/cambridge/igcse/business/',
  'igcse/cambridge/chemistry': '/boards/cambridge/igcse/chemistry/',
  'igcse/cambridge/computer-science': '/boards/cambridge/igcse/computer-science/',
  'igcse/cambridge/economics': '/boards/cambridge/igcse/economics/',
  'igcse/cambridge/ict': '/boards/cambridge/igcse/ict/',
  'igcse/cambridge/mathematics': '/boards/cambridge/igcse/mathematics/',
  'igcse/cambridge/physics': '/boards/cambridge/igcse/physics/',
  'igcse/cambridge/sociology': '/boards/cambridge/igcse/sociology/',
  'igcse/cambridge/world-history': '/boards/cambridge/igcse/world-history/',
  'igcse/edexcel/biology': '/boards/edexcel/igcse/biology/',
  'igcse/edexcel/chemistry': '/boards/edexcel/igcse/chemistry/',
  'igcse/edexcel/economics': '/boards/edexcel/igcse/economics/',
  'igcse/edexcel/english-language': '/boards/edexcel/igcse/english-language/',
  'igcse/edexcel/mathematics': '/boards/edexcel/igcse/mathematics/',
  'igcse/edexcel/physics': '/boards/edexcel/igcse/physics/',
  'igcse/edexcel/world-history': '/boards/edexcel/igcse/world-history/',
  'o-levels/cambridge/accounting': '/boards/cambridge/o-level/accounting/',
  'o-levels/cambridge/biology': '/boards/cambridge/o-level/biology/',
  'o-levels/cambridge/business': '/boards/cambridge/o-level/business/',
  'o-levels/cambridge/chemistry': '/boards/cambridge/o-level/chemistry/',
  'o-levels/cambridge/commerce': '/boards/cambridge/o-level/commerce/',
  'o-levels/cambridge/computer-science': '/boards/cambridge/o-level/computer-science/',
  'o-levels/cambridge/economics': '/boards/cambridge/o-level/economics/',
  'o-levels/cambridge/english-language': '/boards/cambridge/o-level/english-language/',
  'o-levels/cambridge/mathematics': '/boards/cambridge/o-level/mathematics/',
  'o-levels/cambridge/pakistan-studies': '/boards/cambridge/o-level/pakistan-studies/',
  'o-levels/cambridge/physics': '/boards/cambridge/o-level/physics/',
  'o-levels/cambridge/sociology': '/boards/cambridge/o-level/sociology/',
  'o-levels/cambridge/statistics': '/boards/cambridge/o-level/statistics/',
  'o-levels/cambridge/world-history': '/boards/cambridge/o-level/world-history/',
  'subjects/accounting': '/subjects/accounting/',
  'subjects/biology': '/subjects/biology/',
  'subjects/business': '/subjects/business/',
  'subjects/chemistry': '/subjects/chemistry/',
  'subjects/commerce': '/subjects/commerce/',
  'subjects/computer-science': '/subjects/computer-science/',
  'subjects/economics': '/subjects/economics/',
  'subjects/english-literature': '/subjects/english-literature/',
  'subjects/environmental-management': '/subjects/environmental-management/',
  'subjects/geography': '/subjects/geography/',
  'subjects/global-perspectives': '/subjects/global-perspectives/',
  'subjects/islamiyat': '/subjects/islamiyat/',
  'subjects/law': '/subjects/law/',
  'subjects/mathematics': '/subjects/mathematics/',
  'subjects/pakistan-studies': '/subjects/pakistan-studies/',
  'subjects/physics': '/subjects/physics/',
  'subjects/psychology': '/subjects/psychology/',
  'subjects/sociology': '/subjects/sociology/',
  'subjects/statistics': '/subjects/statistics/',
  'subjects/urdu-language': '/subjects/urdu-language/',
  'subjects/world-history': '/subjects/world-history/',
};

export function marlbridgeUrlFor(pagePath: string): string | undefined {
  const key = pagePath.replace(/^\/+|\/+$/g, '');
  const path = MARLBRIDGE_PAGES[key];
  return path ? MARLBRIDGE_ORIGIN + path : undefined;
}

/**
 * Syllabus codes with a free 10-minute diagnostic on Marlbridge (checked live
 * on 24 Sep 2026: /practice/<code>/ returned 200 for all 19). The practice
 * page lists that syllabus's diagnostics; /diagnostics/ lists all of them.
 */
export const MARLBRIDGE_DIAGNOSTICS_HUB = MARLBRIDGE_ORIGIN + '/diagnostics/';
const DIAGNOSTIC_CODES = new Set([
  '0580', '0610', '0620', '0625', '2210', '2281', '4024', '4CH1', '4PH1', '5054',
  '5070', '7115', '9609', '9618', '9700', '9701', '9702', '9708', '9709',
]);

export function marlbridgeDiagnosticFor(code: string): string | undefined {
  const c = code.trim().toUpperCase();
  return DIAGNOSTIC_CODES.has(c) ? `${MARLBRIDGE_ORIGIN}/practice/${c}/` : undefined;
}
