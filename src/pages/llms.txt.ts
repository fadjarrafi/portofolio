import { getCollection } from 'astro:content';
import { BLOG_URL, PERSON, SITE_URL, readExperiences } from '../utils/identity';

// llms.txt (https://llmstxt.org): a plain-markdown map of the site for LLMs
// and answer engines, generated from the same collections as the pages.

const byNewest = <T extends { data: { publishedAt: string } }>(a: T, b: T) =>
  new Date(b.data.publishedAt).getTime() - new Date(a.data.publishedAt).getTime();

export async function GET() {
  const caseStudies = (await getCollection('case-studies')).sort(byNewest);
  const thoughts = (await getCollection('thoughts')).sort(byNewest);
  const experiences = readExperiences();

  const lines = [
    `# ${PERSON.name}`,
    '',
    `> ${PERSON.description}`,
    '',
    `${PERSON.name} (full name ${PERSON.alternateName}) is a ${PERSON.jobTitle.toLowerCase()} based in Indonesia. This site holds case studies and a digital garden of shorter notes. Technical articles live on the First Principles blog at ${BLOG_URL}.`,
    '',
    `Profiles: ${PERSON.sameAs.join(', ')}`,
    '',
    '## Work experience',
    '',
    ...experiences.map(
      (e) => `- ${e.role}, ${e.company} (${e.period}): ${e.description} Stack: ${e.technologies.join(', ')}.`
    ),
    '',
    '## Case studies',
    '',
    ...caseStudies.map((c) => {
      const slug = c.id.replace(/\.mdx?$/, '');
      const status = c.data.status ? ` [${c.data.status}]` : '';
      return `- [${c.data.title}](${SITE_URL}/case-studies/${slug}/)${status}: ${c.data.summary ?? ''}`;
    }),
    '',
    '## Digital garden',
    '',
    ...thoughts.map((t) => {
      const [lang, file] = t.id.split('/');
      const slug = file.replace(/\.mdx?$/, '');
      return `- [${t.data.title.trim()}](${SITE_URL}/garden/thoughts/${lang}/${slug}/): ${t.data.summary ?? ''}`;
    }),
    '',
    '## Optional',
    '',
    `- [Full text of case studies and garden notes](${SITE_URL}/llms-full.txt)`,
    `- [Concepts, a personal lexicon](${SITE_URL}/garden/concepts/)`,
    `- [Library, reading notes](${SITE_URL}/garden/library/)`,
    `- [First Principles blog](${BLOG_URL}/posts)`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
