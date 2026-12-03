import { useMemo, useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { VscSearch, VscListFlat, VscExtensions, VscClose } from 'react-icons/vsc';
import ArticleCard from '../components/ArticleCard';
import { Segmented } from '../components/ui';
import { profile } from '../data';
import type { Article } from '../types/content';

const DEV_TO = `https://dev.to/${profile.devto}`;

const ArticlesPage = ({ articles }: InferGetStaticPropsType<typeof getStaticProps>) => {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const tags = useMemo(() => {
    const counts: Record<string, number> = {};
    articles.forEach((a) => (a.tag_list || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = articles.filter(
      (a) =>
        (!tag || (a.tag_list || []).includes(tag)) &&
        (!q || `${a.title} ${a.description} ${(a.tag_list || []).join(' ')}`.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) =>
      sort === 'popular'
        ? b.public_reactions_count - a.public_reactions_count
        : new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  }, [articles, query, tag, sort]);

  const filtering = Boolean(query || tag);
  const [featured, ...rest] = filtered;
  const showFeatured = !filtering && sort === 'latest' && layout === 'grid' && featured;
  const list = showFeatured ? rest : filtered;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <p className="font-mono text-sm text-muted">
        <span className="text-syn-punct">{'{ '}</span>
        <span className="text-syn-prop">&quot;source&quot;</span>
        <span className="text-syn-punct">: </span>
        <a href={DEV_TO} target="_blank" rel="noopener noreferrer" className="text-syn-string hover:underline">
          &quot;dev.to/{profile.devto}&quot;
        </a>
        <span className="text-syn-punct">, </span>
        <span className="text-syn-prop">&quot;count&quot;</span>
        <span className="text-syn-punct">: </span>
        <span className="text-syn-number">{articles.length}</span>
        <span className="text-syn-punct">{' }'}</span>
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-heading md:text-5xl">Articles &amp; tutorials</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Notes from building things — Django, Python, deployment and the web.
      </p>

      {articles.length === 0 ? (
        <p className="mt-8 text-muted">
          Couldn&apos;t load articles right now. Read them on{' '}
          <a href={DEV_TO} target="_blank" rel="noopener noreferrer" className="vs-link">dev.to/{profile.devto}</a>.
        </p>
      ) : (
        <>
          {/* Controls */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <VscSearch className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
                aria-label="Search articles"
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
            {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
            {tag && <> tagged <span className="font-mono text-syn-keyword">#{tag}</span></>}
            {query && <> matching “{query}”</>}
          </p>

          {showFeatured && (
            <div className="mt-4">
              <ArticleCard article={featured} variant="featured" />
            </div>
          )}

          {list.length > 0 && (
            <div className={layout === 'grid' ? 'mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3' : 'mt-4 divide-y divide-line'}>
              {list.map((article) => (
                <ArticleCard key={article.id} article={article} variant={layout} />
              ))}
            </div>
          )}

          {filtered.length === 0 && (
            <p className="mt-10 text-center text-muted">No articles match. Try another search or tag.</p>
          )}
        </>
      )}
    </div>
  );
};

export const getStaticProps: GetStaticProps<{ articles: Article[] }> = async () => {
  let articles: Article[] = [];
  try {
    // With an API key we also get page views; otherwise use the public endpoint.
    const res = process.env.DEV_TO_API_KEY
      ? await fetch('https://dev.to/api/articles/me/published?per_page=30', {
          headers: { 'api-key': process.env.DEV_TO_API_KEY },
        })
      : await fetch(`https://dev.to/api/articles?username=${profile.devto}&per_page=30`);
    const data = await res.json();
    if (Array.isArray(data)) {
      // Keep only the fields the page uses (smaller page payload).
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      articles = data.map((a: any): Article => ({
        id: a.id,
        title: a.title,
        description: a.description,
        url: a.url,
        cover_image: a.cover_image || null,
        social_image: a.social_image || null,
        published_at: a.published_at,
        readable_publish_date: a.readable_publish_date,
        reading_time_minutes: a.reading_time_minutes || null,
        tag_list: Array.isArray(a.tag_list) ? a.tag_list : String(a.tag_list || '').split(', ').filter(Boolean),
        public_reactions_count: a.public_reactions_count || 0,
        comments_count: a.comments_count || 0,
        ...(typeof a.page_views_count === 'number' ? { page_views_count: a.page_views_count } : {}),
      }));
    }
  } catch (error) {
    console.error('Failed to fetch dev.to articles:', error);
  }

  return {
    props: { articles },
    revalidate: 600,
  };
};

export default ArticlesPage;
