export interface Board {
  name: string;
  tag: string;
  blurb: string;
  levels: { label: string; href: string }[];
}

export const boards: Board[] = [
  {
    name: 'Cambridge',
    tag: 'CAIE',
    blurb: 'The most widely-followed international syllabus, with full IGCSE and A Level coverage.',
    levels: [
      { label: 'IGCSE', href: '/igcse/cambridge/' },
      { label: 'O Level', href: '/o-levels/cambridge/' },
      { label: 'A Level', href: '/a-levels/cambridge/' },
    ],
  },
  {
    name: 'Edexcel',
    tag: 'Pearson',
    blurb: 'IAL and IGCSE Edexcel specifications taught to the latest mark schemes.',
    levels: [
      { label: 'IGCSE', href: '/igcse/edexcel/' },
      { label: 'A Level', href: '/a-levels/edexcel/' },
    ],
  },
  {
    name: 'AQA',
    tag: 'UK Board',
    blurb: 'AQA’s UK GCSE and A Level specifications, for students entered through an AQA-approved school.',
    levels: [
      { label: 'GCSE', href: '/igcse/aqa/' },
      { label: 'A Level', href: '/a-levels/aqa/' },
    ],
  },
  {
    name: 'OxfordAQA',
    tag: 'International',
    blurb: 'International GCSEs and International A Levels for students at OxfordAQA centres outside the UK.',
    levels: [
      { label: 'IGCSE', href: '/igcse/oxfordaqa/' },
      { label: 'A Level', href: '/a-levels/oxfordaqa/' },
    ],
  },
];
