/**
 * LINKEDIN POSTS
 * --------------
 * LinkedIn doesn't let websites fetch personal posts automatically, so list the
 * posts you want to show here. They're mixed with your blog's RSS articles
 * (profile.blogFeed) and the Articles page shows the 10 newest.
 *
 * To add a post:
 *   1. On LinkedIn, open the post → "…" menu → "Copy link to post".
 *   2. Add an entry below with that link, the date and the text (or an excerpt).
 *   3. Optional: save the post's image in /public/linkedin/ and set `image`.
 *
 * Example:
 *   {
 *     url: 'https://www.linkedin.com/posts/mrkaushalp_activity-1234567890',
 *     date: '2026-11-20',
 *     title: 'Launching ListingPilot AI',
 *     text: 'After months of building, ListingPilot AI is live! It turns product photos into …',
 *     image: '/linkedin/listingpilot-launch.jpg',
 *     tags: ['ai', 'ecommerce', 'saas'],
 *   },
 */
import type { LinkedInPost } from '../types/content';

const linkedinPosts: LinkedInPost[] = [
  // Add your posts here (newest first is easiest to maintain).
];

export default linkedinPosts;
