/** Counts and labels read from the published catalogue, so page copy cannot drift from it. */
import { getCollection } from 'astro:content';
import { compareSubjectEntries } from './subject-order';

export const publishedSubjects = async () =>
  (await getCollection('subjects', ({ data }) => !data.draft)).sort(compareSubjectEntries);

const LEVELS = [
  ['o-levels', 'O Level'],
  ['igcse', 'IGCSE'],
  ['a-levels', 'A Level'],
] as const;

/** Levels per subject, taken from its published course pages (the same rule as the subject page).
    A subject with no course page keeps the list typed in its own file. */
export async function subjectLevels() {
  const coursePages = await getCollection('subjectBoards', ({ data }) => !data.draft);
  return (subject: { id: string; data: { levels: string[] } }): string[] => {
    const taught = new Set(
      coursePages
        .filter((p) => (p.data.subjectHub ?? p.data.subject) === subject.id)
        .map((p) => p.data.levelSlug),
    );
    const levels = LEVELS.filter(([slug]) => taught.has(slug)).map(([, label]) => label);
    return levels.length ? levels : subject.data.levels;
  };
}
