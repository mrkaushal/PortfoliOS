/**
 * Builds the Articles page feed: LinkedIn posts from data/linkedin.ts plus
 * dev.to articles fetched at build time, merged into one list (newest first).
 */
import { formatDate } from './format';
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

/* eslint-disable @typescript-eslint/no-explicit-any */
export const fetchDevto = async (username: string): Promise<FeedItem[]> => {
  try {
    // With an API key we also get page views; otherwise use the public endpoint.
    const res = process.env.DEV_TO_API_KEY
      ? await fetch('https://dev.to/api/articles/me/published?per_page=30', {
          headers: { 'api-key': process.env.DEV_TO_API_KEY },
        })
      : await fetch(`https://dev.to/api/articles?username=${username}&per_page=30`);
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.map(
      (a: any): FeedItem => ({
        id: `devto-${a.id}`,
        source: 'devto',
        title: a.title,
        description: a.description || '',
        url: a.url,
        image: a.cover_image || a.social_image || null,
        date: a.published_at,
        displayDate: formatDate(a.published_at),
        readingMinutes: a.reading_time_minutes || null,
        tags: Array.isArray(a.tag_list) ? a.tag_list : String(a.tag_list || '').split(', ').filter(Boolean),
        reactions: a.public_reactions_count ?? null,
        comments: a.comments_count ?? null,
        views: typeof a.page_views_count === 'number' ? a.page_views_count : null,
      })
    );
  } catch (error) {
    console.error('Failed to fetch dev.to articles:', error);
    return [];
  }
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export const sortByDate = (items: FeedItem[]): FeedItem[] =>
  [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
