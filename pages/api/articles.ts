import type { NextApiRequest, NextApiResponse } from 'next';
import { getLatestFeed } from '../../lib/feed';
import type { FeedItem } from '../../types/content';

/** GET /api/articles?limit=5 — newest LinkedIn posts and blog articles (used by the terminal). */
export default async function handler(req: NextApiRequest, res: NextApiResponse<FeedItem[]>) {
  const limit = Math.min(10, Math.max(1, Number(req.query.limit) || 10));
  const items = await getLatestFeed(limit);
  // Let the CDN serve it for 10 minutes, then refresh in the background.
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  res.json(items);
}
