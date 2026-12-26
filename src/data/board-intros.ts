// Per-board editorial content for the board index pages
// (/a-levels/cambridge/, /igcse/edexcel/, /o-levels/cambridge/ …).
//
// These pages were previously ~186 words — a heading, a link list and a price
// box — and Google reported them as "Crawled – currently not indexed".
// Each combination now carries its own explanation of how that board actually
// works, which is the thing a parent is trying to find out.
//
// Key is `${levelSlug}|${board}`.

export interface BoardIntro {
  /** Short lead sentence shown under the "How <board> <level> works" heading. */
  lead: string;
  /** Body paragraphs. Plain strings — no markup. */
  paragraphs: string[];
  faqs: { q: string; a: string }[];
}

export const boardIntros: Record<string, BoardIntro> = {
  'a-levels|cambridge': {
    lead: 'Cambridge International A Level is the route most Pakistani schools follow, and its defining feature is that it can be taken in two stages.',
    paragraphs: [
      'Students normally sit AS Level at the end of the first year and A2 at the end of the second, with the AS marks carried forward into the final grade. Cambridge allows that carry-forward to a series within 13 months, for example from June of one year to June of the next. That staged structure is the main reason families choose Cambridge: it spreads the pressure across two years and gives an honest reading of where the grade is heading while there is still a year left to move it.',
      'In the sciences, Cambridge examines practical work directly. Chemistry, Physics and Biology each include a supervised practical paper sat at the exam centre, plus a written paper built around planning, analysis and evaluation. Those papers are worth roughly a quarter of the qualification between them, and they reward a specific skill — designing an experiment and judging data on paper — that is very teachable and very often left until too late.',
      'Every course on this page is taught from the current Cambridge syllabus for that code, with past-paper work from the first term rather than the last. In Pakistan the exams are sat in the June and November series. Classes are live and capped small, homework is set and marked weekly, and you get the recording afterwards.',
    ],
    faqs: [
      { q: 'Can my child sit AS in the first year and A2 in the second?', a: 'Yes, and most of our families do. AS marks can be carried forward into the full A Level grade if the A Level is completed within 13 months of the AS series, for example June AS and then the following June. Two exceptions: Urdu Language & Literature (9866) has no AS stage, and in Mathematics (9709) an AS made of Pure 1 and Pure 2 cannot be carried forward. Staging spreads the workload, and an AS result gives you a genuine mid-course reading of the final grade rather than a guess. Some students sit everything at the end instead — both routes are valid and your school will usually have a preference.' },
      { q: 'How are the science practicals examined?', a: 'At A Level, Cambridge sciences include a supervised practical test taken at the exam centre and a separate written paper on planning, analysis and evaluation. Both are examined by Cambridge rather than assessed by a teacher. We drill the recurring practical formats and the way marks are awarded for readings, precision and reasoning, using real past papers. The practical test itself is hands-on, and Cambridge expects candidates to learn where practical work is part of the course, so laboratory practice at school or the exam centre is still needed alongside online classes.' },
      { q: 'Is Cambridge A Level accepted for Pakistani universities?', a: 'Yes. Cambridge A Levels are converted through IBCC equivalence for admission to Pakistani universities, and are accepted directly by universities in the UK, Gulf, North America and beyond. For IBCC’s Pre-Medical group the three A Level subjects are Physics, Chemistry and Biology; for Pre-Engineering they are Physics, Chemistry and Mathematics.' },
    ],
  },

  'a-levels|edexcel': {
    lead: 'Most courses on this page are Edexcel International A Levels (IAL), which are modular: units are sat in stages and a single unit can be resat. Three courses here are linear, so check the code on your child’s exam entry first.',
    paragraphs: [
      'International A Level Biology, Chemistry and Physics are each built from six units, sat in stages rather than all at the end. Units 1 to 3 form the International AS and can be banked at the end of the first year; units 4 to 6 complete the full A Level. Mathematics (YMA01) also has six units: four Pure units and two applied units. Economics and Business have four units, and Accounting has two. Most units can be sat in January, June or October. Marks carry forward, and a unit that goes badly can be retaken without putting the rest of the qualification back on the table. Compared with a linear course, where two years of work meet a single exam season, it is a fundamentally different risk profile.',
      'Three courses on this page do not work that way. International A Level Law (YLA1) is linear: its two papers are sat together in the June series, there is no International AS award, and a resit means sitting both papers again. Mathematics 9MA0 and Urdu 9UR0 are UK A Levels (GCE), not International A Levels: all papers are sat in one May/June series at the end of the course, with no unit resits.',
      'The International A Level sciences are examined entirely by written paper. Practical skills sit in their own dedicated written units rather than a laboratory test or a teacher-assessed endorsement, so there is no lab logbook to maintain over two years. For private candidates in Pakistan, and for students whose school laboratory cannot support a full A Level practical programme, that removes an obstacle which on other boards can be genuinely hard to solve.',
      'The sciences are changing. Pearson has redeveloped International A Level Biology, Chemistry and Physics for first teaching from September 2027. The current International AS is last assessed in June 2028 and the current International A Level in June 2029, and units from the current and new versions cannot be mixed. Each science page explains what that means for a student starting now.',
      'One point on who can sit them: Pearson does not offer International A Levels to candidates studying in the UK, other than at an online school. Students at school in the UK take UK A Levels instead.',
      'Every course here is taught from the current Edexcel specification, with mock papers timed to the actual unit or paper structure so a weak area is caught before it is sat rather than after.',
    ],
    faqs: [
      { q: 'Can individual units be resat?', a: 'In the modular International A Levels, yes: Biology, Chemistry, Physics, Mathematics (YMA01), Economics, Business and Accounting. Units are sat in stages, marks carry forward, and a weak unit can be retaken without re-sitting the rest of the qualification. It is the reason families who have been caught out once by a bad exam week often move to Edexcel. Three courses on this page are different. International A Level Law is linear, with both papers sat in the same June series, and individual paper resits are not allowed. Mathematics 9MA0 and Urdu 9UR0 are UK A Levels, with every paper sat in one May/June series.' },
      { q: 'Is there a practical endorsement to complete?', a: 'No. Edexcel International A Level sciences are 100% examined by written paper, with practical skills assessed in dedicated written units. There is no separately reported endorsement and no teacher assessment, which makes it the simplest route for private candidates and for students without full laboratory access.' },
      { q: 'How does Edexcel compare with Cambridge or AQA?', a: 'Cambridge is staged AS/A2 and examines science practicals in a supervised laboratory test. AQA is fully linear with a separately reported practical endorsement. Edexcel International A Level is modular with unit resits and no endorsement. Universities accept all three, though individual courses set their own entry requirements, so choose on structure and circumstances rather than reputation.' },
    ],
  },

  'a-levels|oxfordaqa': {
    lead: 'OxfordAQA International A Levels are modular: units are sat in stages, and the best result for each one counts.',
    paragraphs: [
      "OxfordAQA is not AQA. It is a separate exam board for schools outside the UK, with its own codes and papers. International GCSE codes begin 92, and International A Level codes begin 96 or 97. Before you book, check the code on your child’s statement of entry.",
      "AS papers make up 40% of the full A Level, and the rest comes from the second year. For most of our courses OxfordAQA states that a unit can be resat any number of times, with the best result counting. That is the main difference from AQA’s UK A Levels, where every paper is sat at the end.",
      "Science practical skills are tested in written papers, and there is no laboratory exam. Students still carry out ten practicals at their school or centre.",
      "Two courses are changing. Business has moved to code 9725, with the older 9625 ending after January 2028. Mathematics 9660 is replaced by 9760 for students starting from September 2027. Each course page explains what that means.",
      "Entries are made through OxfordAQA centres. In Pakistan, private candidates register with the British Council, which can confirm whether a subject is available in the series you want.",
    ],
    faqs: [
      { q: 'Is OxfordAQA the same as AQA?', a: 'No. AQA sets UK GCSEs and A Levels. OxfordAQA is a separate board that offers International GCSEs and International A Levels to schools outside the UK, with different codes and papers.' },
      { q: 'Can units be resat?', a: 'OxfordAQA states that a unit can be resat any number of times and the best result counts, in Biology, Business, Chemistry, Economics, Mathematics and Physics. Check the final resit dates for Business 9625 and Mathematics 9660, which are being withdrawn.' },
      { q: 'Which subjects do you not offer with OxfordAQA?', a: 'OxfordAQA has no A Level Law or Urdu. We teach Law with Cambridge, Edexcel and AQA, and Urdu with Cambridge and Edexcel.' },
    ],
  },

  'igcse|oxfordaqa': {
    lead: 'OxfordAQA International GCSEs are linear: all the papers are sat together at the end of the course.',
    paragraphs: [
      "OxfordAQA is not AQA. It is a separate exam board for schools outside the UK, with its own codes and papers. International GCSE codes begin 92, and International A Level codes begin 96 or 97. Before you book, check the code on your child’s statement of entry.",
      "Most of these courses have two written papers worth 50% each. In the sciences either paper can test any part of the specification, and there is no practical exam. Mathematics has two tiers, Core and Extension. English Language offers a second exam or a coursework route.",
      "Two courses need care with dates. History (9245) is new, with first exams from May/June 2028. Mathematics (9260) is replaced by 9233 for students starting from September 2027.",
      "Entries are made through OxfordAQA centres. In Pakistan, private candidates register with the British Council, which can confirm whether a subject is available in the series you want.",
    ],
    faqs: [
      { q: 'Is OxfordAQA the same as AQA?', a: 'No. AQA’s own qualification at this stage is the UK GCSE. OxfordAQA is a separate board that offers International GCSEs to schools outside the UK, with different codes and papers.' },
      { q: 'My school says "AQA". Which course do we need?', a: 'Look at the code on the statement of entry. Codes beginning 92 are OxfordAQA International GCSEs, taught on these pages. Codes beginning 8 are AQA’s UK GCSEs, which we teach separately.' },
      { q: 'Do you teach Pakistan Studies and Urdu with OxfordAQA?', a: 'Yes: Pakistan Studies (9236) and Urdu (9264), both at International GCSE.' },
    ],
  },

  'a-levels|aqa': {
    lead: 'AQA A Level is fully linear: every paper is sat at the end of the two years, with nothing banked along the way.',
    paragraphs: [
      'First, who can sit these exams. These pages follow AQA’s UK A Level specifications. AQA accepts private candidates only at approved schools and colleges in the UK, so its exams cannot be sat privately abroad, and a school outside the UK can enter students only if it is an AQA-approved centre. Where OxfordAQA offers an equivalent International A Level, AQA may restrict such schools to it. OxfordAQA is a separate board: its specifications have their own codes (96xx or 97xx) and their own papers, and what is said here about AQA’s structure does not describe them. Check the code on your school’s statement of entry. Each subject page names the OxfordAQA specification in its subject, where there is one.',
      'There are no modular resits and no AS marks carried forward. Everything a student has learned since the first week of Year 12 has to be available to them in one exam season. That single fact should shape how the course is taught, and usually does not — taught topic by topic and revised in a panic each spring, AQA punishes students severely.',
      'We teach it as a connected subject instead, deliberately dragging earlier material back into later work so that by exam season a question drawing on two topics at once is routine rather than a shock. In most AQA subjects the final paper is explicitly synoptic: it can pull from anywhere in the specification, which means there is no topic list to revise for it — the syllabus is the topic list.',
      'One thing worth knowing early if your child is a private candidate, which with AQA means sitting in the UK: AQA sciences carry a separate practical endorsement, assessed by teachers across at least twelve practical sessions and reported alongside the grade rather than counted in it. It does not change the A Level grade, but UK universities often expect a pass for laboratory-science degrees, and it cannot be arranged retrospectively. Ask your exam centre about it at the start of the course, not in the final term.',
    ],
    faqs: [
      { q: 'Can my child sit AQA A Levels in Pakistan or the Gulf?', a: 'Not as a private candidate: AQA accepts private candidates only in the UK. Outside the UK, AQA A Levels are entered only by schools that are AQA-approved centres, and AQA may restrict those schools to the OxfordAQA International A Level where one exists. If your school is outside the UK and says "AQA", check whether the code on the statement of entry is an AQA code (7xxx) or an OxfordAQA one (96xx or 97xx). They are separate specifications with their own papers.' },
      { q: 'Can AQA units be resat individually?', a: 'No — AQA A Level is fully linear. All papers are sat at the end of the course and nothing is banked along the way. If a modular structure with unit resits would suit your child better, Edexcel International A Level offers exactly that, and we teach it too.' },
      { q: 'What is the practical endorsement, and does my child need it?', a: 'It is a separate pass/fail assessment of practical skills in the sciences, judged by teachers across at least twelve occasions of practical work and reported alongside the A Level grade rather than counted in it. A student can be awarded an A* without it. However, UK universities often expect a pass for laboratory-science degrees, so private candidates aiming at medicine, pharmacy or engineering should confirm endorsement provision with their exam centre at the start of the course.' },
      { q: 'Why is the final paper harder than the others?', a: 'Because it is synoptic — it can draw on any content in the specification and leans heavily on applying ideas in unfamiliar contexts. Students who have learned the subject as a set of separate modules struggle to move between them at speed. We interleave topics from the first term so that by spring this is routine.' },
    ],
  },

  'igcse|cambridge': {
    lead: 'Cambridge IGCSE is the most widely followed international qualification at this stage — and the single most consequential thing about it is the tier your child is entered for.',
    paragraphs: [
      'Many Cambridge IGCSE subjects split candidates into Core and Extended. It is a grade ceiling, not a difficulty setting: entered for Core, the highest grade available is a C no matter how well the papers go; entered for Extended, the top grades are open (A* to G in the sciences, A* to E in Mathematics). Subjects such as Business, Economics and Computer Science have no tiers. That decision is usually made by the school, often earlier than families expect, and it quietly determines what your child can walk away with. If they are aiming at A Level sciences and have been placed on Core, it is worth raising promptly — entries can normally still be amended.',
      'The sciences add a practical component that every candidate sits, but centres choose the form: either a supervised laboratory test or a written Alternative to Practical, both carrying the same weight. For students learning online the written alternative is usually what their centre offers, and it rewards something specific — reading an experiment critically rather than performing one. Spotting the uncontrolled variable, reading a scale correctly, explaining why a result is anomalous rather than just noting that it is.',
      'Cambridge revises syllabuses from time to time, so it is worth checking that your child’s notes and past-paper practice match the current version. Every course here is taught from the current syllabus document. Exams are sat in the June and November series; in 2027, Pakistan Studies (0448) and Urdu as a Second Language (0539) are examined in June only.',
    ],
    faqs: [
      { q: 'What is the difference between Core and Extended?', a: 'The tier sets the grades available before the exam is written. Core covers grades C to G; Extended covers A* to G in the sciences (A* to E in Mathematics) and includes additional content. A student entered for Core cannot be awarded a B however well they perform. Most students aiming at A Level sciences should be on Extended, and we assess which route fits within the first fortnight of classes.' },
      { q: 'Does my child need a school laboratory?', a: 'Not necessarily. Every science candidate sits a practical component, but centres choose between a supervised laboratory test and a written Alternative to Practical, both worth the same. Most students learning with us online are entered for the written alternative, which tests understanding of method and data rather than lab technique. We drill it with past papers.' },
      { q: 'Is IGCSE the same as O Level for IBCC equivalence?', a: 'They are treated as equivalent. IGCSE offers Core and Extended tiers; Cambridge O Level has a single tier for all candidates. Which one your child takes is decided by their school, and we prepare students for both. For equivalence in Pakistan, IBCC asks for eight subjects, including English, Mathematics, Urdu, Islamiyat and Pakistan Studies.' },
    ],
  },

  'igcse|edexcel': {
    lead: 'In the sciences, Edexcel International GCSE is examined entirely by written paper — no coursework and no practical exam at all.',
    paragraphs: [
      'Cambridge science students sit either a laboratory test or a written Alternative to Practical. Edexcel science students sit neither. Experimental skills are examined inside the written papers instead: a question hands your child a method and a table of results and asks them to find the flaw, plot the data, or explain the anomaly. Nothing is assessed by a teacher and nothing needs a school laboratory.',
      'For a Pakistani family that suits two situations especially well. If your child is a private candidate, or at a school whose laboratory provision is thin, the problem disappears. And most subjects here have series in May/June and November, so a student can sit early, retake, or split subjects across two sittings. Pakistan Studies is the exception: it is examined in June only.',
      'The other International GCSE subjects on this page are examined by written paper too, with two things worth knowing. Mathematics A (4MA1) is tiered: Foundation tier covers grades 5 to 1 and Higher tier grades 9 to 4. English Language A (4EA1) has an optional coursework route in place of its second exam paper, marked by the student’s school and moderated by Pearson. International GCSE grades run from 9 to 1.',
      'Urdu (1UR0) is different again. It is Pearson’s UK GCSE, not an International GCSE. It has four papers, in listening, speaking, reading and writing, taken at Foundation or Higher tier in the May/June series, and the speaking test is conducted by a teacher at the school or exam centre.',
      'Edexcel also has a distinct examining habit worth preparing for: it likes to place familiar material in an unfamiliar setting. The underlying content is the content your child already knows, but students who have only memorised worked examples freeze when it arrives dressed as something new. A good deal of our teaching is about making the reasoning solid enough that the disguise does not matter.',
    ],
    faqs: [
      { q: 'Is there a practical exam?', a: 'No. Edexcel International GCSE sciences are assessed entirely by written paper, with no laboratory test, no Alternative to Practical and no coursework. Experimental skills are examined inside those papers — interpreting a method, spotting an uncontrolled variable, judging whether a result is reliable.' },
      { q: 'When can my child sit the exams?', a: 'Edexcel International GCSE runs May/June and November series; the January series ended after 2023. That gives real flexibility for sitting early, retaking without waiting a full year, or splitting subjects across two sittings. Not every subject runs in November: of the courses here, Pakistan Studies is examined in June only, and GCSE Urdu, a UK qualification, in May/June only. Confirm which series your exam centre actually offers before planning around it.' },
      { q: 'Is Edexcel International GCSE easier than Cambridge IGCSE?', a: 'Not easier — differently shaped. Cambridge splits many subjects into Core and Extended tiers and adds a practical component; Edexcel sciences have neither, so candidates sit the same papers with the full grade range, 9 to 1, open. Mathematics A is the exception, with Foundation and Higher tiers. Universities and IBCC treat them as equivalent. In practice your school decides, and we teach both.' },
    ],
  },

  'igcse|aqa': {
    lead: 'One thing to be straight about first: AQA does not publish a separate IGCSE. Its qualification at this stage is the UK GCSE, and these course pages follow that specification.',
    paragraphs: [
      'Who can sit it matters just as much. AQA accepts private candidates only at approved schools and colleges in the UK, so its GCSEs cannot be sat privately abroad, and a school outside the UK can enter students only if it is an AQA-approved centre. Where OxfordAQA, a separate board, offers an equivalent International GCSE, AQA may restrict such schools to it. OxfordAQA codes begin 92 and it sets its own papers, so if your child’s school says "AQA", check the code on the statement of entry. We teach OxfordAQA classes too, so tell us which code it is when you book. Each subject page names the OxfordAQA specification to look for. The other thing to settle early with AQA GCSE is the tier.',
      'Both papers in a subject are sat at one tier or the other, and the tier decides the grades available before your child writes a word. Foundation awards grades 1 to 5. Higher awards 4 to 9, with an allowed grade 3 for a near miss. There is no route from a Foundation entry to a grade 6. That matters a great deal for a student heading for A Level sciences, or for an IBCC equivalence that will sit alongside a medical or engineering application: they need the top of the range open to them. Schools sometimes enter borderline students at Foundation to protect a pass — defensible for the school, often wrong for the child. Ask early which tier your child is on, because entries can usually still be changed.',
      'AQA sciences specify a set of required practicals which are examined in writing rather than performed in the exam. Your child is asked what the method was, why a step was included and what could have gone wrong — which is genuinely good news for students learning online, because the marks depend on understanding the investigations rather than on how well-equipped a laboratory is.',
    ],
    faqs: [
      { q: 'Is there an AQA IGCSE?', a: 'Not from AQA itself: its qualification at this stage is the UK GCSE. OxfordAQA, a separate board, offers International GCSEs, and international centres may be restricted to those. Check the code on your school’s statement of entry.' },
      { q: 'Can my child sit AQA GCSEs in Pakistan or the Gulf?', a: 'Not as a private candidate: AQA accepts private candidates only in the UK. Outside the UK, AQA GCSEs are entered only by schools that are AQA-approved centres, and AQA may restrict those schools to the OxfordAQA International GCSE where one exists. AQA GCSE codes begin 8 (Chemistry is 8462); OxfordAQA codes begin 92 (Chemistry is 9202). They are separate specifications with their own papers, so check the statement of entry.' },
      { q: 'What is the difference between Foundation and Higher tier?', a: 'The tier sets the grades available before the exam is written. Foundation awards grades 1 to 5; Higher awards 4 to 9, with an allowed grade 3 for a student who narrowly misses. A child entered at Foundation cannot be awarded a 6 however well they perform. If they are heading for A Level sciences, Higher needs to be the target — and entries can usually still be changed if you raise it early.' },
      { q: 'Do the required practicals need a school laboratory?', a: 'Not for the exam. AQA specifies a set of required practicals and examines them in writing — students are asked about the method, the results and the sources of error, never asked to perform an experiment in the exam hall. We work through each investigation in class using real past-paper questions.' },
    ],
  },

  'o-levels|cambridge': {
    lead: 'Cambridge O Level is the route many Pakistani schools enter students for, and it differs from IGCSE in one practical way: there are no tiers.',
    paragraphs: [
      'Every candidate sits the same papers with the full grade range open, so there is no Core/Extended entry decision to get wrong and no grade ceiling set before the exam. For a lot of families that is one less thing to manage, and it is the main structural difference from the IGCSE route.',
      'In the sciences, O Level includes a practical component that centres take either as a supervised laboratory test or as the written Alternative to Practical, both carrying the same weight. Many candidates, including private candidates, take the written alternative. It rewards apparatus knowledge, careful readings, uncertainty and graph work rather than lab technique — all of which we train directly from past papers.',
      'O Level and IGCSE are treated as equivalent by IBCC and by universities, so the choice is your school’s rather than a judgement about difficulty. What matters more is the transition: an O Level grade is the first real signal of whether A Level sciences will be manageable, and we teach with that next step explicitly in view.',
      'For families outside Pakistan, one thing is changing. Cambridge is moving some O Levels to the IGCSE code in its administrative zones 3 and 5: Accounting, Business, Economics and Commerce from 2028, and Mathematics (Syllabus D) from 2029. O Levels continue in zone 4, which includes Pakistan. If your child will sit abroad, ask the exam centre which code it will enter.',
    ],
    faqs: [
      { q: 'Is O Level harder or easier than IGCSE?', a: 'Neither — they are different routes to an equivalent qualification. The practical difference is tiering: IGCSE splits many subjects into Core and Extended, while O Level has a single tier so every candidate can reach the top grades. IBCC and universities treat them the same, and your school decides which one your child sits.' },
      { q: 'Does O Level need a school laboratory?', a: 'Not necessarily. Centres enter candidates for either a practical test or the written Alternative to Practical, both worth the same. Many candidates, including private candidates, take the written route. We train the skills both papers reward — apparatus, readings, uncertainties and graph work — using real past papers.' },
      { q: 'Will O Level prepare my child for A Level?', a: 'That is exactly how we teach it. O Level lays the groundwork for A Level sciences, and the habits that matter most — precise definitions, structured explanation, reliable calculation — are the same ones examiners reward two years later. Building them now makes the A Level step markedly easier.' },
    ],
  },
};
