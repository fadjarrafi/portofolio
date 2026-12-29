import { readFileSync } from 'node:fs';
import path from 'node:path';

// Single source for who the site is about. The JSON-LD Person node, article
// bylines and llms.txt all read from here, so answer engines see one
// consistent entity instead of several slightly different descriptions.

export const SITE_URL = 'https://fadjarrafi.my.id';
export const BLOG_URL = 'https://principle.fadjarrafi.my.id';

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON = {
  name: 'Fadjar Rafi',
  alternateName: 'Fadjar Irfan Rafi',
  jobTitle: 'Fullstack Developer',
  description:
    'Fullstack developer in Indonesia with 3+ years shipping systems end to end: Laravel + Vue storefronts with live payment flows, internal PHP and Odoo apps, and a retrieval-augmented summarisation service on FastAPI, Qdrant and an LLM.',
  image: `${SITE_URL}/avatar/fadjar.jpg`,
  sameAs: [
    'https://github.com/fadjardev',
    'https://www.linkedin.com/in/fadjar-irfan-rafi',
    BLOG_URL,
  ],
};

interface Experience {
  role: string;
  company: string;
  period: string;
  location?: string;
  description: string;
  technologies: string[];
}

export function readExperiences(): Experience[] {
  const file = path.resolve('./public/data/experiences.json');
  return JSON.parse(readFileSync(file, 'utf-8'));
}

/** Compact Person reference for author/publisher fields on article pages. */
export const personRef = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PERSON.name,
  url: `${SITE_URL}/`,
};

/** Full Person node, built from experiences.json so it can't drift from the CV section. */
export function personNode() {
  const experiences = readExperiences();
  const current = experiences.find((e) => /present/i.test(e.period));
  const knowsAbout = [...new Set(experiences.flatMap((e) => e.technologies))];

  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: PERSON.name,
    alternateName: PERSON.alternateName,
    url: `${SITE_URL}/`,
    image: PERSON.image,
    jobTitle: PERSON.jobTitle,
    description: PERSON.description,
    ...(current && { worksFor: { '@type': 'Organization', name: current.company } }),
    address: { '@type': 'PostalAddress', addressCountry: 'ID' },
    knowsAbout,
    knowsLanguage: ['en', 'id'],
    sameAs: PERSON.sameAs,
  };
}

export const websiteNode = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: 'fadjarrafi',
  inLanguage: 'en',
  publisher: { '@id': PERSON_ID },
};

/**
 * BreadcrumbList node. Pass the trail after Home as [name, absolute URL] pairs;
 * the last pair is the current page.
 */
export function breadcrumbNode(pageUrl: string, trail: [string, string][]) {
  const items: [string, string][] = [['Home', `${SITE_URL}/`], ...trail];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map(([name, item], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item,
    })),
  };
}
