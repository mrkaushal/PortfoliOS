import type { GetServerSideProps } from 'next';
import { site, files } from '../data';

// Served at /sitemap.xml — generated from data/navigation.js.
const PRIORITY: Record<string, string> = { '/': '1.0', '/about': '0.9', '/projects': '0.9', '/resume': '0.8', '/contact': '0.7' };

export const buildSitemap = (): string => {
  const lastmod = new Date().toISOString().split('T')[0];
  const urls = files
    .map(
      (f) => `  <url>
    <loc>${site.url}${f.path === '/' ? '/' : f.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${f.path === '/articles' || f.path === '/github' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${PRIORITY[f.path] || '0.6'}</priority>
  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate');
  res.write(buildSitemap());
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
