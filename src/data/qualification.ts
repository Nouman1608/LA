/**
 * Which qualification a course page leads to, read from the course file's own frontmatter
 * (src/content/subject-boards/*.mdx). Pages use these instead of keeping their own subject lists.
 *
 * The frontmatter says it in three places:
 *   - `subjectName` ends in a qualifier on a course that needs telling apart: "Mathematics (UK)",
 *     "Mathematics (International)", "Urdu (UK GCSE)";
 *   - `level` is "GCSE" on a UK GCSE, which is filed under /igcse/ (AQA's GCSEs, Pearson's Urdu);
 *   - a linear International A Level has an assessment row "Structure: Linear …" (Law YLA1).
 */
type Course = {
  subjectName: string;
  level: string;
  levelSlug: string;
  assessment?: { label: string; value: string }[];
};

/** The qualifier a course name ends in, brackets included: "(UK)", "(UK GCSE)"; '' if none. */
export const qualifier = (name: string): string => name.match(/\(([^)]+)\)$/)?.[0] ?? '';

/** A UK GCSE filed under /igcse/. A GCSE is not an IGCSE. */
export const isUkGcse = (c: { level: string; levelSlug: string }): boolean =>
  c.levelSlug === 'igcse' && c.level === 'GCSE';

/**
 * The qualification of a Pearson Edexcel course. The /a-levels/edexcel/ hub holds International
 * A Levels and UK A Levels (GCE); /igcse/edexcel/ holds International GCSEs and a UK GCSE.
 */
export const EDEXCEL_QUALIFICATIONS = ['International A Level', 'UK A Level', 'International GCSE', 'UK GCSE'];
export function edexcelQualification(c: Course): string {
  const uk = qualifier(c.subjectName).startsWith('(UK');
  if (c.levelSlug === 'a-levels') return uk ? 'UK A Level' : 'International A Level';
  if (c.levelSlug === 'igcse') return uk || isUkGcse(c) ? 'UK GCSE' : 'International GCSE';
  return c.level;
}

/**
 * The same, as the sub-heading a course sits under on its Edexcel hub. International A Levels
 * are modular (units sat in stages) unless the course file's "Structure" row says linear.
 */
export const EDEXCEL_GROUPS = [
  'International A Level (modular)',
  'International A Level (linear)',
  'UK A Level',
  'International GCSE',
  'UK GCSE',
];
export function edexcelGroup(c: Course): string {
  const qualification = edexcelQualification(c);
  if (qualification !== 'International A Level') return qualification;
  const linear = (c.assessment ?? []).some((row) => row.label === 'Structure' && /^Linear\b/.test(row.value));
  return `${qualification} (${linear ? 'linear' : 'modular'})`;
}
