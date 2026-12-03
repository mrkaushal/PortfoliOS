/**
 * SITE & SEO SETTINGS
 * -------------------
 * Used for page titles, meta descriptions, social share cards, the sitemap,
 * robots.txt and the structured data that search engines read.
 *
 * `url` must be the public address where this portfolio is deployed. You can
 * also set NEXT_PUBLIC_SITE_URL in your hosting environment to override it.
 */
import type { SiteConfig } from '../types/content';
const site: SiteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://web.kaushalpatel.com').replace(/\/$/, ''),
  // Product name of this site (og:site_name, web app name). Page titles still use your name.
  name: 'PortfoliOS',
  // %s is replaced by the page title, e.g. "About · Kaushal Patel"
  titleTemplate: '%s · Kaushal Patel',
  defaultTitle: 'Kaushal Patel — Data Enthusiast & Full-Stack Developer',
  description:
    // Keep it under ~160 characters so search results show it in full.
    'Portfolio of Kaushal Patel, a data enthusiast and full-stack developer working with Python, Django and Next.js. Projects, experience, articles and resume.',
  keywords: [
    'Kaushal Patel',
    'Kaushal Patel portfolio',
    'full-stack developer',
    'data analyst',
    'Python developer',
    'Django developer',
    'Next.js developer',
    'web developer India',
    'VS Code portfolio',
    'PortfoliOS',
  ],
  locale: 'en_IN',
  language: 'en',
  // 1200×630 image shown when a page is shared (lives in /public)
  ogImage: '/og-image.png',
  twitterHandle: '@mr_kaushal_p',
  themeColor: '#1f1f1f',
};

export default site;
