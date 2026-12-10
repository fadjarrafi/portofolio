import { getCollection } from 'astro:content';
import { PERSON, SITE_URL } from '../utils/identity';

// Full markdown of every case study and garden note in one file, so an LLM
// can read the site without rendering HTML. MDX component tags (e.g.
// <YouTube />) are dropped since they mean nothing outside the page.

const byNewest = <T extends { data: { publishedAt: string } }>(a: T, b: T) =>
  new Date(b.data.publishedAt).getTime() - new Date(a.data.publishedAt).getTime();

const stripComponents = (body: string) =>
  body.replace(/^\s*<[A-Z][\w.]*[^>]*\/>\s*$/gm, '').replace(/\n{3,}/g, '\n\n').trim();

function section(title: string, url: string, meta: string[], body: string) {
  return [`# ${title.trim()}`, '', `URL: ${url}`, ...meta, '', stripComponents(body), ''].join('\n');
}

export async function GET() {
  const caseStudies = (await getCollection('case-studies')).sort(byNewest);
  const thoughts = (await getCollection('thoughts')).sort(byNewest);

  const parts = [
    `# ${PERSON.name}: case studies and notes`,
    '',
    `> Author: ${PERSON.name}, ${PERSON.jobTitle}. Source: ${SITE_URL}/`,
    '',
    ...caseStudies.map((c) =>
      section(
        c.data.title,
        `${SITE_URL}/case-studies/${c.id.replace(/\.mdx?$/, '')}/`,
        [
          `Published: ${c.data.publishedAt}`,
          ...(c.data.updated ? [`Updated: ${c.data.updated}`] : []),
          ...(c.data.role ? [`Role: ${c.data.role}`] : []),
          ...(c.data.summary ? [`Summary: ${c.data.summary}`] : []),
        ],
        c.body ?? ''
      )
    ),
    ...thoughts.map((t) => {
      const [lang, file] = t.id.split('/');
      return section(
        t.data.title,
        `${SITE_URL}/garden/thoughts/${lang}/${file.replace(/\.mdx?$/, '')}/`,
        [
          `Published: ${t.data.publishedAt}`,
          ...(t.data.updated ? [`Updated: ${t.data.updated}`] : []),
          ...(t.data.summary ? [`Summary: ${t.data.summary}`] : []),
        ],
        t.body ?? ''
      );
    }),
  ];

  return new Response(parts.join('\n---\n\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
