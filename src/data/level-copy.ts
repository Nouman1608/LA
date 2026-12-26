// Sales copy and FAQs for the level hubs. Moved here on 14 December 2026 from the
// two "…online-tuition-classes-in-pakistan" landing pages that duplicated
// /a-levels/ and /igcse/; those URLs now redirect to the hubs.

export interface LevelCopy {
  lead: string;
  pointsTitle: string;
  points: { title: string; body: string }[];
  relatedTitle: string;
  related: { label: string; href: string }[];
  faqs: { q: string; a: string }[];
}

export const levelCopy: Record<string, LevelCopy> = {
  'a-levels': {
    lead: 'A Level grades open or close university doors, and the difference between a B and an A* is usually technique, not effort. Our A Level online tuition pairs your child with a teacher who knows their exact board and subject, runs live classes built around past papers and answer structure, and tracks progress every week. Whether you need a single subject shored up or a full combination taught from scratch, you start with a free trial and only continue if it’s working.',
    pointsTitle: 'Why students choose us for A Level',
    points: [
      { title: 'Four exam boards', body: 'Cambridge (CAIE), Edexcel, AQA and OxfordAQA — taught by teachers who know each board’s papers, mark schemes and command words.' },
      { title: 'Live, with recordings', body: 'Real-time classes in a virtual classroom, 1:1 or small group, so your child can ask questions and stay accountable week to week. Class recordings are included.' },
      { title: 'Exam-focused teaching', body: 'Past-paper drilling, structured answer technique and timed practice — the things that move grades, not just content coverage.' },
      { title: 'Sciences & humanities', body: 'From Chemistry, Physics and Maths to Economics, Business and Law — pick single subjects or a full A Level combination.' },
    ],
    relatedTitle: 'Popular A Level subjects',
    related: [
      { label: 'Chemistry', href: '/subjects/chemistry/' },
      { label: 'Physics', href: '/subjects/physics/' },
      { label: 'Mathematics', href: '/subjects/mathematics/' },
      { label: 'Biology', href: '/subjects/biology/' },
      { label: 'Economics', href: '/subjects/economics/' },
      { label: 'All subjects', href: '/subjects/' },
    ],
    faqs: [
      { q: 'Which exam boards do you teach for A Level?', a: 'Cambridge International (CAIE), Pearson Edexcel, AQA and OxfordAQA. Our AQA courses follow AQA’s UK A Level specifications, and OxfordAQA is a separate board with its own codes and papers. We teach OxfordAQA classes too, so tell us the code on your statement of entry. We match you with a teacher who specialises in your board and subjects.' },
      { q: 'Are classes one-to-one or in groups?', a: 'Both options are available. One-to-one gives fully personalised pace; small groups are more affordable and still highly interactive.' },
      { q: 'Can overseas Pakistani students join?', a: 'Yes. Classes are fully online and we schedule around your timezone, so students in the Gulf, UK and beyond learn alongside our Lahore-based students.' },
      { q: 'How do I start?', a: 'Book a free trial class. You meet the teacher, see how a session runs, and only continue if it’s the right fit.' },
    ],
  },
  igcse: {
    lead: 'IGCSE and O Level are where strong study habits and real subject understanding are built — or where gaps quietly form that resurface at A Level. Our online tuition keeps classes live and interactive, pairs each student with a teacher who knows their board, and drills past-paper technique alongside genuine understanding. From a single difficult subject to a full combination, students across Pakistan and overseas learn with us, and every family starts with a free trial.',
    pointsTitle: 'Why families choose us for IGCSE',
    points: [
      { title: 'IGCSE & O Level', body: 'Full coverage of Cambridge IGCSE / O Level, Edexcel International GCSE and AQA’s UK GCSE — matched to your child’s exact syllabus.' },
      { title: 'Strong foundations', body: 'We build the core understanding O & A Level success is later built on, not just rote answers for the next test.' },
      { title: 'Past-paper technique', body: 'Marked practice, command-word training and timed papers so students know exactly how marks are won and lost.' },
      { title: 'Single subjects or many', body: 'Sciences, maths, business, humanities and languages — take a single subject or your whole IGCSE combination.' },
    ],
    relatedTitle: 'O Level courses and popular subjects',
    related: [
      { label: 'O Level courses', href: '/o-levels/' },
      { label: 'Chemistry', href: '/subjects/chemistry/' },
      { label: 'Mathematics', href: '/subjects/mathematics/' },
      { label: 'Biology', href: '/subjects/biology/' },
      { label: 'Accounting', href: '/subjects/accounting/' },
      { label: 'Computer Science', href: '/subjects/computer-science/' },
      { label: 'All subjects', href: '/subjects/' },
    ],
    faqs: [
      { q: 'What’s the difference between IGCSE and O Level here?', a: 'Both are covered. Cambridge offers O Level and IGCSE variants of many subjects, and Edexcel offers International GCSE; we teach to whichever your school or exam centre enters you for.' },
      { q: 'Which boards do you support?', a: 'Cambridge (CAIE), Pearson Edexcel and AQA. AQA has no IGCSE: our AQA courses follow its UK GCSE. Share your board, subjects and syllabus codes and we assign a specialist teacher.' },
      { q: 'My school says "AQA". Is that AQA or OxfordAQA?', a: 'Check the code on the statement of entry. AQA’s UK GCSE codes begin 8 (Chemistry is 8462), and those are what our AQA courses teach. OxfordAQA is a separate board for schools outside the UK: its International GCSE codes begin 92 (Chemistry is 9202) and it sets its own papers. AQA accepts private candidates only in the UK, and it may restrict schools outside the UK to the OxfordAQA qualification. We teach OxfordAQA classes too, so tell us the code when you book.' },
      { q: 'Do you teach single subjects?', a: 'Yes. Many students join for one or two tricky subjects; others take a full combination. You choose, and pricing scales with the number of subjects.' },
      { q: 'How do we begin?', a: 'Book a free trial class to meet the teacher and see the virtual classroom before committing.' },
    ],
  },
};
