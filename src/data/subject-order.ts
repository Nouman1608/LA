/** Display order for subjects inside each board menu / board listing.
 *  Subjects listed here come first, in this exact sequence. Any subject not
 *  listed (English, History, Law, Urdu, …) follows afterwards, A–Z. */
export const subjectPriority = [
  'chemistry',
  'mathematics',
  'biology',
  'physics',
  'computer-science',
  'economics',
  'business',
  'accounting',
  'sociology',
] as const;

const rank = (slug: string): number => {
  const i = (subjectPriority as readonly string[]).indexOf(slug);
  return i === -1 ? subjectPriority.length : i;
};

/** Comparator: priority order first, then alphabetical by display name. */
export function compareSubjects(
  a: { subject: string; subjectName: string },
  b: { subject: string; subjectName: string },
): number {
  return rank(a.subject) - rank(b.subject) || a.subjectName.localeCompare(b.subjectName);
}

/** Same order for entries of the `subjects` collection (slug = entry id). */
export function compareSubjectEntries(
  a: { id: string; data: { name: string } },
  b: { id: string; data: { name: string } },
): number {
  return compareSubjects(
    { subject: a.id, subjectName: a.data.name },
    { subject: b.id, subjectName: b.data.name },
  );
}
