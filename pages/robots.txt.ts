import type { GetServerSideProps } from 'next';
import { site } from '../data';

// Served at /robots.txt
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate');
  res.write(`User-agent: *
Allow: /
Disallow: /api/
Disallow: /bookmarks

Sitemap: ${site.url}/sitemap.xml
Host: ${site.url}
`);
  res.end();
  return { props: {} };
}

export default function Robots() {
  return null;
}
