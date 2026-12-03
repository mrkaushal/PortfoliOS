/**
 * Builds the Articles page feed: LinkedIn posts from data/linkedin.ts plus
 * blog articles read from an RSS feed at build time, merged into one list (newest first).
 */
import { formatDate } from './format';
import profile from '../data/profile';
import linkedinPosts from '../data/linkedin';
import type { FeedItem, LinkedInPost } from '../types/content';

/** First sentence (or first ~90 characters) of a post, used when it has no title. */
const deriveTitle = (text: string): string => {
  const firstLine = text.trim().split('\n')[0];
  const sentence = firstLine.split(/(?<=[.!?])\s/)[0];
  return sentence.length > 90 ? `${sentence.slice(0, 87).trimEnd()}…` : sentence;
};

const excerpt = (text: string, max = 220): string => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

export const linkedinToFeed = (posts: LinkedInPost[]): FeedItem[] =>
  posts.map((p, i) => {
    const words = p.text.trim().split(/\s+/).length;
    const title = p.title?.trim() || deriveTitle(p.text);
    // Don't repeat the derived title at the start of the description.
    const body = p.title ? p.text : p.text.trim().slice(title.replace(/…$/, '').length);
    return {
      id: `linkedin-${i}-${p.date}`,
      source: 'linkedin',
      title,
      description: excerpt(body || p.text),
      url: p.url,
      image: p.image || null,
      date: new Date(p.date).toISOString(),
      displayDate: formatDate(p.date),
      readingMinutes: Math.max(1, Math.round(words / 200)),
      tags: (p.tags || []).map((t) => t.replace(/^#/, '').toLowerCase()),
      reactions: null,
      comments: null,
      views: null,
    };
  });

const decodeEntities = (text: string): string =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

/** Text of one XML element, with CDATA unwrapped and entities decoded. */
const readTag = (xml: string, tag: string): string => {
  const match = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  if (!match) return '';
  const raw = match[1].trim().replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1');
  return decodeEntities(raw).trim();
};

const stripHtml = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** "Business & Strategy" → "business-strategy" */
const toTag = (category: string): string =>
  category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Reads an RSS 2.0 feed (e.g. a blog's /feed/) into feed items. Returns [] if it can't be loaded. */
export const fetchRss = async (url: string): Promise<FeedItem[]> => {
  if (!url) return [];
  try {
    const res = await fetch(url, { headers: { Accept: 'application/rss+xml, application/xml' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const items = xml.match(/<item[\s>][\s\S]*?<\/item>/g) || [];
    return items.flatMap((item): FeedItem[] => {
      const title = readTag(item, 'title');
      const link = readTag(item, 'link');
      const pubDate = new Date(readTag(item, 'pubDate'));
      if (!title || !link || Number.isNaN(pubDate.getTime())) return [];
      const body = stripHtml(readTag(item, 'content:encoded'));
      const categories = (item.match(/<category[^>]*>[\s\S]*?<\/category>/g) || []).map((c) =>
        toTag(readTag(c, 'category'))
      );
      const enclosure = item.match(/<enclosure[^>]*\surl="([^"]+)"[^>]*type="image\//);
      const iso = pubDate.toISOString();
      return [
        {
          id: `blog-${link}`,
          source: 'blog',
          title,
          description: excerpt(stripHtml(readTag(item, 'description')) || body),
          url: link,
          image: enclosure ? decodeEntities(enclosure[1]) : null,
          date: iso,
          displayDate: formatDate(iso),
          readingMinutes: body ? Math.max(1, Math.round(body.split(' ').length / 200)) : null,
          tags: Array.from(new Set(categories.filter(Boolean))),
          reactions: null,
          comments: null,
          views: null,
        },
      ];
    });
  } catch (error) {
    console.error(`Failed to load RSS feed ${url}:`, error);
    return [];
  }
};

export const sortByDate = (items: FeedItem[]): FeedItem[] =>
  [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

/** The newest LinkedIn posts and blog articles, merged — used by the Articles page, home page and terminal. */
export const getLatestFeed = async (limit: number): Promise<FeedItem[]> => {
  const blog = await fetchRss(profile.blogFeed);
  return sortByDate([...linkedinToFeed(linkedinPosts), ...blog]).slice(0, limit);
};
