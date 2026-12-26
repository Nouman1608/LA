/**
 * /llms.txt -- a plain-text summary for AI answer engines (llmstxt.org).
 * Built from the same data files the site renders, so nothing here can say
 * more than, or drift from, the pages themselves. Deliberately carries no
 * results, review or experience figures: those live on /results/ and
 * /teachers/, where they are shown with their evidence.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, juniorCampus, juniorCampusAddress } from '../data/site';

export const GET: APIRoute = async () => {
  const subjects = await getCollection('subjects', ({ data }) => !data.draft);
  const boardPages = await getCollection('subjectBoards', ({ data }) => !data.draft);
  const boards = [...new Set(boardPages.map((b) => b.data.boardName))].sort();
  const boardList = boards.length > 1 ? `${boards.slice(0, -1).join(', ')} and ${boards[boards.length - 1]}` : boards.join('');
  const u = (p: string) => new URL(p, site.domain).href;

  const body = `# ${site.name}

> ${site.tagline}. Live online IGCSE, O Level and A Level classes (exam boards: ${boardList}), taught from ${site.location} since ${site.founded}. For families in Pakistan and Pakistani families abroad. Class recordings are included. First class free. WhatsApp ${site.contact.phone}.

## Campuses in Lahore
${site.campuses.map((c) => `- ${c.name}: ${c.address}`).join('\n')}
- Hours at these two campuses: ${site.campusHours}
- Taught in person at these two campuses: ${site.campusClasses}
- Junior Campus (Grades 2 to 8), a separate building from the Bahria Town campus: ${juniorCampusAddress}. Open ${juniorCampus.hours.days}, ${juniorCampus.hours.label}. Details: ${u('/junior-campus/')}

## Portal sign-in
- Junior Campus families: ${site.portal.juniorLogin}
- Everyone else (senior classes, online classes): ${site.portal.seniorLogin}

## Key pages
- [Subjects](${u('/subjects/')}): ${subjects.length} subjects, each with its board and level class pages (${boardPages.length} in total)
- [Pricing](${u('/pricing/')}): group and 1-to-1 fees
- [Teachers](${u('/teachers/')}): named teachers, with their schools and teaching experience
- [Results](${u('/results/')}): students' grades and Google reviews
- [Past papers](${u('/past-papers/')}): links to each exam board's official past papers, mark schemes and examiner reports
- [Pakistani expats](${u('/pakistani-expats/')}): online classes for Pakistani families in the Gulf, the UK and beyond
- [Blog](${u('/blog/')}): exam, subject-choice and results-day guidance
- [Contact](${u('/contact/')}): book a free trial class

## Related
- [Marlbridge](https://marlbridge.com/): the flagship subsidiary of Learners Academy, its parent holding company. Has free syllabus guides, revision notes and 10-minute diagnostics
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
