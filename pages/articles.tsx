import { useMemo, useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { VscSearch, VscListFlat, VscExtensions, VscClose, VscArrowRight } from 'react-icons/vsc';
import { FaLinkedinIn } from 'react-icons/fa';
import ArticleCard, { SOURCE_META } from '../components/ArticleCard';
import { Segmented, spotlight } from '../components/ui';
import { profile, socials } from '../data';
import linkedinPosts from '../data/linkedin';
import { fetchDevto, linkedinToFeed, sortByDate } from '../lib/feed';
import type { FeedItem, FeedSource } from '../types/content';

const DEV_TO = `https://dev.to/${profile.devto}`;
const LINKEDIN = socials.find((s) => s.social === 'linkedin');

type SourceFilter = 'all' | FeedSource;

const ArticlesPage = ({ items }: InferGetStaticPropsType<typeof getStaticProps>) => {
  const [source, setSource] = useState<SourceFilter>('all');
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const counts = useMemo(
    () => ({
      all: items.length,
      linkedin: items.filter((i) => i.source === 'linkedin').length,
      devto: items.filter((i) => i.source === 'devto').length,
    }),
    [items]
  );

  const bySource = useMemo(() => (source === 'all' ? items : items.filter((i) => i.source === source)), [items, source]);

  const tags = useMemo(() => {
    const tally: Record<string, number> = {};
    bySource.forEach((i) => i.tags.forEach((t) => (tally[t] = (tally[t] || 0) + 1)));
    return Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [bySource]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bySource.filter(
      (i) =>
        (!tag || i.tags.includes(tag)) &&
        (!q || `${i.title} ${i.description} ${i.tags.join(' ')}`.toLowerCase().includes(q))
    );
    return sort === 'popular'
      ? [...list].sort((a, b) => (b.reactions ?? -1) - (a.reactions ?? -1))
      : list; // already newest first
  }, [bySource, query, tag, sort]);

  const filtering = Boolean(query || tag);
  const [featured, ...rest] = filtered;
  const showFeatured = !filtering && sort === 'latest' && layout === 'grid' && featured;
  const list = showFeatured ? rest : filtered;

  const sourceOptions = (['all', 'linkedin', 'devto'] as SourceFilter[]).map((s) => ({
    value: s,
    label: `${s === 'all' ? 'All' : SOURCE_META[s].label} ${counts[s]}`,
  }));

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
        <span className="text-syn-punct">, </span>
        <a href={DEV_TO} target="_blank" rel="noopener noreferrer" className="text-syn-string hover:underline">
          &quot;dev.to&quot;
        </a>
        <span className="text-syn-punct">], </span>
        <span className="text-syn-prop">&quot;count&quot;</span>
        <span className="text-syn-punct">: </span>
        <span className="text-syn-number">{items.length}</span>
        <span className="text-syn-punct">{' }'}</span>
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-heading md:text-5xl">Posts &amp; articles</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Updates from LinkedIn and tutorials from dev.to — notes from building things with AI, Python, Django and the web.
      </p>

      {/* Controls */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Segmented
          label="Source"
          value={source}
          onChange={(v) => {
            setSource(v);
            setTag(null);
          }}
          options={sourceOptions}
        />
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
        <label className="flex items-center gap-2 text-[13px] text-muted">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value as 'latest' | 'popular')} className="vs-input w-auto py-1 font-ui">
            <option value="latest">Latest</option>
            <option value="popular">Most reactions</option>
          </select>
        </label>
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

      <p className="mt-4 text-xs text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
        {tag && <> tagged <span className="font-mono text-syn-keyword">#{tag}</span></>}
        {query && <> matching “{query}”</>}
      </p>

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

      {filtered.length === 0 && source !== 'linkedin' && (
        <p className="mt-10 text-center text-muted">
          {items.length === 0 ? (
            <>
              Couldn&apos;t load posts right now. Read them on{' '}
              <a href={DEV_TO} target="_blank" rel="noopener noreferrer" className="vs-link">dev.to/{profile.devto}</a>.
            </>
          ) : (
            'Nothing matches. Try another search or tag.'
          )}
        </p>
      )}

      {/* LinkedIn call-to-action — always useful, and the main content when no posts are listed yet */}
      {LINKEDIN && (counts.linkedin === 0 || source === 'linkedin') && (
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
              {counts.linkedin === 0 ? 'More on LinkedIn' : 'See all my LinkedIn posts'}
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

export const getStaticProps: GetStaticProps<{ items: FeedItem[] }> = async () => {
  const devto = await fetchDevto(profile.devto);
  const items = sortByDate([...linkedinToFeed(linkedinPosts), ...devto]);
  return {
    props: { items },
    revalidate: 600,
  };
};

export default ArticlesPage;
