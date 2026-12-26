/**
 * Names of the three level hubs (/a-levels/, /igcse/, /o-levels/).
 *
 * A hub's name is fixed by its URL, not taken from whichever page happens to
 * be listed first. The /igcse/ hub also lists AQA's UK GCSE courses, whose own
 * `level` is "GCSE" (AQA publishes no IGCSE), so reading the name from a
 * page's `level` field could relabel the whole IGCSE hub.
 */
export const LEVEL_HUB_NAME: Record<string, string> = {
  'a-levels': 'A Level',
  igcse: 'IGCSE',
  'o-levels': 'O Level',
};

export const levelHubName = (levelSlug: string, fallback: string): string =>
  LEVEL_HUB_NAME[levelSlug] ?? fallback;

/**
 * The hub's name as a course or board page shows it in its breadcrumb. A UK GCSE page lives
 * under /igcse/, so its trail reads "IGCSE & GCSE": a GCSE is not an IGCSE.
 */
export const levelCrumbName = (levelSlug: string, level: string): string =>
  levelSlug === 'igcse' && level === 'GCSE' ? 'IGCSE & GCSE' : levelHubName(levelSlug, level);
