import { useMemo, useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { VscSearch, VscListFlat, VscExtensions, VscClose, VscArrowRight } from 'react-icons/vsc';
import { FaLinkedinIn } from 'react-icons/fa';
import ArticleCard from '../components/ArticleCard';
import { Segmented, spotlight } from '../components/ui';
import { profile, site, socials } from '../data';
import { getLatestFeed } from '../lib/feed';
import type { FeedItem, PageSeo } from '../types/content';

const LINKEDIN = socials.find((s) => s.social === 'linkedin');
const BLOG = profile.blogFeed ? new URL(profile.blogFeed).origin : null;

/** How many of the newest posts and articles to show. */
const MAX_POSTS = 10;

const ArticlesPage = ({ items }: InferGetStaticPropsType<typeof getStaticProps>) => {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const tags = useMemo(() => {
    const tally: Record<string, number> = {};
    items.forEach((i) => i.tags.forEach((t) => (tally[t] = (tally[t] || 0) + 1)));
    return Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (!tag || i.tags.includes(tag)) &&
        (!q || `${i.title} ${i.description} ${i.tags.join(' ')}`.toLowerCase().includes(q))
    ); // already newest first
  }, [items, query, tag]);

  const filtering = Boolean(query || tag);
  const [featured, ...rest] = filtered;
  const showFeatured = !filtering && layout === 'grid' && featured;
  const list = showFeatured ? rest : filtered;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <p className="font-mono text-sm text-muted">
        <span className="text-syn-punct">{'{ '}</span>
        <span className="text-syn-prop">&quot;sources&quot;</span>
        <span className="text-syn-punct">: [</span>
        {LINKEDIN && (
          <a href={LINKEDIN.href} target="_blank" rel="noopener noreferrer" className="text-syn-string hover:underline">
            &quot;linkedin&quot;
          </a>
        )}
        {LINKEDIN && BLOG && <span className="text-syn-punct">, </span>}
        {BLOG && (
          <a href={BLOG} target="_blank" rel="noopener noreferrer" className="text-syn-string hover:underline">
            &quot;blog&quot;
          </a>
        )}
        <span className="text-syn-punct">], </span>
        <span className="text-syn-prop">&quot;count&quot;</span>
        <span className="text-syn-punct">: </span>
        <span className="text-syn-number">{items.length}</span>
        <span className="text-syn-punct">{' }'}</span>
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-heading md:text-5xl">Posts &amp; articles</h1>
      <p className="mt-2 max-w-2xl text-muted">
        My latest LinkedIn posts and blog articles — notes on AI, business, marketing and building for the web.
      </p>

      {/* Controls */}
      {items.length > 0 && (
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <VscSearch className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts and articles"
            aria-label="Search posts and articles"
            className="vs-input pl-8 font-ui"
          />
        </div>
        <Segmented
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: 'grid', label: 'Grid', icon: <VscExtensions /> },
            { value: 'list', label: 'List', icon: <VscListFlat /> },
          ]}
        />
      </div>
      )}

      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Filter by tag">
          {tags.map(([t, n]) => (
            <button
              key={t}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(tag === t ? null : t)}
              className="tab-pill border border-line font-mono text-xs"
            >
              #{t} <span className="opacity-60">{n}</span>
            </button>
          ))}
          {filtering && (
            <button
              type="button"
              onClick={() => {
                setTag(null);
                setQuery('');
              }}
              className="flex items-center gap-1 px-2 text-xs text-link hover:underline"
            >
              <VscClose /> Clear filters
            </button>
          )}
        </div>
      )}

      {items.length > 0 && (
      <p className="mt-4 text-xs text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
        {tag && <> tagged <span className="font-mono text-syn-keyword">#{tag}</span></>}
        {query && <> matching “{query}”</>}
      </p>
      )}

      {showFeatured && (
        <div className="mt-4">
          <ArticleCard item={featured} variant="featured" />
        </div>
      )}

      {list.length > 0 && (
        <div className={layout === 'grid' ? 'mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3' : 'mt-4 divide-y divide-line'}>
          {list.map((item) => (
            <ArticleCard key={item.id} item={item} variant={layout} />
          ))}
        </div>
      )}

      {items.length > 0 && filtered.length === 0 && (
        <p className="mt-10 text-center text-muted">Nothing matches. Try another search or tag.</p>
      )}

      {/* LinkedIn call-to-action — links to the full feed, and is the main content when no posts are listed yet */}
      {LINKEDIN && (
        <a
          href={LINKEDIN.href}
          target="_blank"
          rel="noopener noreferrer"
          onMouseMove={spotlight}
          className="vs-card spotlight group mt-10 flex flex-wrap items-center gap-5 p-6 hover:border-accent"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0a66c2] text-2xl text-white">
            <FaLinkedinIn aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-2xl font-semibold text-heading">
              {items.length === 0 ? 'Read my posts on LinkedIn' : 'See all my LinkedIn posts'}
            </span>
            <span className="block text-sm text-muted">
              Building updates, launches and lessons learned — follow along at linkedin.com/in/{LINKEDIN.link}.
            </span>
          </span>
          <span className="vs-btn shrink-0">
            Follow on LinkedIn <VscArrowRight className="transition-transform group-hover:translate-x-1" />
          </span>
        </a>
      )}
    </div>
  );
};

export const getStaticProps: GetStaticProps<{ items: FeedItem[]; seo: PageSeo }> = async () => {
  const items = await getLatestFeed(MAX_POSTS);
  // Tells search engines this page is a list of articles, and what they are.
  const seo: PageSeo = {
    pageType: 'CollectionPage',
    jsonLd: [
      {
        '@type': 'ItemList',
        itemListOrder: 'https://schema.org/ItemListOrderDescending',
        numberOfItems: items.length,
        itemListElement: items.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': item.source === 'blog' ? 'BlogPosting' : 'SocialMediaPosting',
            headline: item.title,
            url: item.url,
            datePublished: item.date,
            ...(item.description ? { description: item.description } : {}),
            ...(item.image ? { image: item.image } : {}),
            author: { '@id': `${site.url}/#person`, name: profile.name },
          },
        })),
      },
    ],
  };
  return {
    props: { items, seo },
    revalidate: 600, // re-read the blog feed at most every 10 minutes
  };
};

export default ArticlesPage;
