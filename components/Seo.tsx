import Head from 'next/head';
import { useRouter } from 'next/router';
import { site, profile, socials, education, skills, findFile } from '../data';
import type { PageSeo } from '../types/content';

type JsonLd = Record<string, unknown>;

const absolute = (path: string): string => (path.startsWith('http') ? path : `${site.url}${path}`);

// schema.org Person — helps search engines build a knowledge panel.
const personSchema = (): JsonLd => ({
  '@type': 'Person',
  '@id': `${site.url}/#person`,
  name: profile.name,
  url: site.url,
  image: profile.avatar,
  jobTitle: profile.roles[0],
  description: profile.tagline,
  email: `mailto:${profile.email}`,
  address: { '@type': 'PostalAddress', addressLocality: profile.location },
  sameAs: socials.filter((s) => s.href.startsWith('http')).map((s) => s.href),
  alumniOf: education.map((e) => ({ '@type': 'EducationalOrganization', name: e.school })),
  knowsAbout: Object.values(skills).flat(),
});

/**
 * Per-page SEO tags. Title/description come from data/navigation.js for the
 * current route; a page can override them with `seo` in its getStaticProps.
 */
const Seo = ({ seo = {} }: { seo?: PageSeo }) => {
  const router = useRouter();
  const file = findFile(router.pathname);
  const isHome = router.pathname === '/';

  const pageTitle = seo.title || file?.title;
  const title = isHome || !pageTitle ? site.defaultTitle : site.titleTemplate.replace('%s', pageTitle);
  const description = seo.description || file?.description || site.description;
  const canonical = absolute(router.pathname === '/' ? '/' : router.pathname);
  const image = absolute(seo.image || site.ogImage);
  const noindex = seo.noindex || (!file && !isHome);

  const graph: JsonLd[] = [
    personSchema(),
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: site.language,
      publisher: { '@id': `${site.url}/#person` },
    },
    {
      '@type': router.pathname === '/about' ? 'ProfilePage' : seo.pageType || 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      isPartOf: { '@id': `${site.url}/#website` },
      about: { '@id': `${site.url}/#person` },
      ...(router.pathname === '/about' ? { mainEntity: { '@id': `${site.url}/#person` } } : {}),
    },
  ];

  if (seo.jsonLd) graph.push(...seo.jsonLd);

  if (!isHome && file) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: file.title, item: canonical },
      ],
    });
  }

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={site.keywords.join(', ')} />
      <meta name="author" content={profile.name} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta
        name="robots"
        content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}
      />
      {!noindex && <link rel="canonical" href={canonical} />}

      {/* Open Graph (Facebook, LinkedIn, WhatsApp, Slack, …) */}
      <meta property="og:type" content={router.pathname === '/about' ? 'profile' : 'website'} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:locale" content={site.locale} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${profile.name} — ${profile.role}`} />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={site.twitterHandle} />
      <meta name="twitter:creator" content={site.twitterHandle} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }}
      />
    </Head>
  );
};

export default Seo;
