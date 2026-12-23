import { BLOG_URL } from './identity';

export interface BlogPost {
  title: string;
  url: string;
  publishedAt: Date;
  category?: string;
}

const FEED_URL = `${BLOG_URL}/rss.xml`;

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

function tag(item: string, name: string): string | undefined {
  const match = item.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return match ? decodeEntities(match[1]) : undefined;
}

/**
 * Latest posts from the First Principles blog, read from its RSS feed at build time.
 *
 * The blog deploys on its own, so a feed outage must not break this site's build:
 * any failure returns an empty list and the home page falls back to a plain link.
 */
export async function getLatestBlogPosts(limit = 5): Promise<BlogPost[]> {
  try {
    const res = await fetch(FEED_URL, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();

    const posts: BlogPost[] = [];
    for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const title = tag(item, 'title');
      const url = tag(item, 'link');
      const publishedAt = new Date(tag(item, 'pubDate') ?? '');
      // Only link back to the blog's own host.
      if (!title || !url?.startsWith(`${BLOG_URL}/`) || Number.isNaN(publishedAt.getTime())) continue;
      posts.push({ title, url, publishedAt, category: tag(item, 'category') });
    }

    return posts.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()).slice(0, limit);
  } catch (error) {
    console.warn(`[blog-feed] Could not read ${FEED_URL}: ${(error as Error).message}`);
    return [];
  }
}
