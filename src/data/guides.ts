/**
 * Which exam guides each landing page links to (audit 3.2.5: 23 of 42 guides had no link from
 * outside the blog, so visitors and search engines rarely reached them). Course pages already link
 * the guides for their syllabus code; subject pages list the guides whose address names the
 * subject. Each slug is a file in src/content/blog; GuideLinks.astro fails the build on an unknown
 * slug, so a renamed or removed guide is noticed at once.
 */
export const guidesByPage: Record<string, string[]> = {
  'a-levels': [
    'how-to-choose-a-level-subjects-pakistan',
    'cambridge-a-level-results-28-july-2027',
    'cambridge-grade-thresholds-explained',
    'ibcc-equivalence-guide-2026-pakistan',
    'mock-exams-o-level-a-level-pakistan-guide',
    'a-level-psychology-9990-guide-pakistan',
  ],
  igcse: [
    'igcse-subject-combinations-pakistan',
    'igcse-vs-o-level-what-is-the-difference',
    'igcse-english-first-vs-second-language-pakistan',
    'cambridge-vs-edexcel-vs-aqa-which-board-pakistan',
    'how-to-use-past-papers-effectively',
  ],
  'o-levels': [
    'igcse-vs-o-level-what-is-the-difference',
    'o-level-islamiyat-2058-guide-pakistan',
    'ibcc-equivalence-guide-2026-pakistan',
    'mock-exams-o-level-a-level-pakistan-guide',
    'cambridge-may-june-2027-exam-timetable-pakistan',
  ],
  retakes: [
    'cambridge-november-2026-results-day',
    'cambridge-remarking-access-to-scripts-retakes-pakistan',
    'private-candidate-registration-may-june-2027-pakistan',
    'cambridge-may-june-2027-exam-timetable-pakistan',
    'caie-results-day-2026-pakistan',
    'oct-nov-2026-revision-timetable',
    'cambridge-grade-thresholds-explained',
  ],
  aitchison: ['how-to-get-into-aitchison-college'],
  gulf: [
    'online-igcse-tuition-timings-saudi-uae-time-zone-guide',
    'pakistani-expat-students-dubai-riyadh-igcse-alevel-results-day',
  ],
};
