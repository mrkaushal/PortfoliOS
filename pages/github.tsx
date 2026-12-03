import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  VscRepo,
  VscOrganization,
  VscLocation,
  VscLinkExternal,
  VscStarEmpty,
  VscRepoForked,
  VscIssues,
  VscCalendar,
  VscSearch,
  VscExtensions,
  VscListFlat,
  VscCopy,
  VscCheck,
  VscClose,
  VscGlobe,
  VscSourceControl,
  VscHistory,
  VscGraph,
  VscWarning,
  VscPersonAdd,
} from 'react-icons/vsc';
import RepoCard, { LanguageDot } from '../components/RepoCard';
import { CountUp, Reveal, Segmented, spotlight, useCopy } from '../components/ui';
import { themes, getTheme } from '../data/themes';
import { profile } from '../data';
import { fetchGithub, languageColor, timeAgo, formatDate } from '../lib/github';
import type { GithubData } from '../lib/github';
import type { GithubRepo, ThemeType } from '../types/content';

// The calendar fetches contribution data in the browser, so render it only there
// (server-rendering it would never match the client and trigger a hydration error).
const GitHubCalendar = dynamic(() => import('react-github-calendar').then((m) => m.GitHubCalendar), {
  ssr: false,
  loading: () => <div className="h-[150px] w-full animate-pulse rounded bg-list-hover" aria-label="Loading contributions" />,
});

// Five colours per scheme, from no activity to most. Light matches the Kaushal Light theme.
const CALENDAR_THEME = {
  dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
  light: ['#ebe5d9', '#d9c7a6', '#c4a576', '#a2804f', '#7a5c32'],
};

type SortKey = 'pushed' | 'stars' | 'name';

const useThemeType = () => {
  const [type, setType] = useState<ThemeType>('dark');
  useEffect(() => {
    const update = (id: string) => setType(themes.find((t) => t.id === id)?.type || 'dark');
    update(getTheme());
    const onTheme = (e: CustomEvent<string>) => update(e.detail);
    window.addEventListener('themechange', onTheme);
    return () => window.removeEventListener('themechange', onTheme);
  }, []);
  return type;
};

// Current time, set after mount so server HTML and first client render match.
const useNow = () => {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
};

/* ---------- Language breakdown bar ---------- */
const LanguageBar = ({
  languages,
  active,
  onPick,
}: {
  languages: [string, number][];
  active: string | null;
  onPick: (lang: string | null) => void;
}) => {
  const total = languages.reduce((sum, [, n]) => sum + n, 0);
  if (!total) return null;
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-list-hover" role="img" aria-label="Languages by number of repositories">
        {languages.map(([lang, n]) => (
          <button
            key={lang}
            type="button"
            title={`${lang}: ${n} ${n === 1 ? 'repo' : 'repos'}`}
            aria-label={`Filter by ${lang}`}
            onClick={() => onPick(active === lang ? null : lang)}
            className={`h-full transition-all hover:brightness-125 ${active && active !== lang ? 'opacity-30' : ''}`}
            style={{ width: `${(n / total) * 100}%`, background: languageColor(lang) }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
        {languages.map(([lang, n]) => (
          <li key={lang}>
            <button
              type="button"
              aria-pressed={active === lang}
              onClick={() => onPick(active === lang ? null : lang)}
              className={`flex items-center gap-1.5 rounded px-1 py-0.5 transition ${
                active === lang ? 'bg-list-active text-list-active-fg' : 'text-muted hover:text-editor-fg'
              } ${active && active !== lang ? 'opacity-50' : ''}`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: languageColor(lang) }} aria-hidden="true" />
              <span className="font-semibold text-editor-fg">{lang}</span>
              {Math.round((n / total) * 100)}%
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ---------- Selected repository details ---------- */
const RepoDetails = ({ repo, now, onClose }: { repo: GithubRepo; now: number | null; onClose: () => void }) => {
  const [copied, copy] = useCopy();
  const cmd = `git clone ${repo.clone_url}`;

  const facts: [string, ReactNode][] = [
    ['Stars', <span key="s" className="flex items-center gap-1"><VscStarEmpty /> {repo.stargazers_count}</span>],
    ['Forks', <span key="f" className="flex items-center gap-1"><VscRepoForked /> {repo.forks}</span>],
    ['Open issues', <span key="i" className="flex items-center gap-1"><VscIssues /> {repo.open_issues_count}</span>],
    ['Created', <span key="c">{formatDate(repo.created_at)}</span>],
  ];

  return (
    <div className="vs-card animate-fade-in overflow-hidden">
      <div className="flex items-center justify-between border-b border-line bg-tabs px-4 py-2">
        <p className="flex items-center gap-1.5 truncate font-mono text-xs text-muted">
          <VscSourceControl /> {repo.full_name}
        </p>
        <button type="button" onClick={onClose} aria-label="Close details" className="rounded p-0.5 hover:bg-list-hover">
          <VscClose />
        </button>
      </div>
      <div className="space-y-4 p-5">
        <div>
          <h3 className="font-display text-2xl font-semibold text-heading">{repo.name}</h3>
          <p className="mt-1 text-sm">{repo.description || 'No description provided.'}</p>
        </div>
        {repo.topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {repo.topics.map((t) => (
              <span key={t} className="rounded-full bg-list-hover px-2 py-0.5 text-[11px] text-link">{t}</span>
            ))}
          </div>
        )}
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {facts.map(([k, v]) => (
            <div key={k} className="rounded border border-line p-2.5">
              <dt className="text-[11px] uppercase tracking-wider text-muted">{k}</dt>
              <dd className="mt-0.5 text-heading">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <LanguageDot language={repo.language} />
          <span suppressHydrationWarning>Last push {now ? timeAgo(repo.pushed_at, now) : formatDate(repo.pushed_at)}</span>
        </div>

        {/* Clone command, like VS Code's "Git: Clone" */}
        <div>
          <p className="mb-1 text-[11px] uppercase tracking-wider text-muted">Clone</p>
          <div className="flex items-center gap-2 rounded border border-input-border bg-input px-3 py-2 font-mono text-xs">
            <span className="select-none text-term-green">$</span>
            <code className="min-w-0 flex-1 truncate">{cmd}</code>
            <button type="button" onClick={() => copy(cmd, 'clone')} aria-label="Copy clone command" title="Copy" className="text-muted hover:text-accent">
              {copied === 'clone' ? <VscCheck className="text-term-green" /> : <VscCopy />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="vs-btn">
            <VscLinkExternal /> Open on GitHub
          </a>
          {repo.homepage && (
            <a href={repo.homepage} target="_blank" rel="noopener noreferrer" className="vs-btn-secondary">
              <VscGlobe /> Live site
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------- Commit-graph style activity ---------- */
const Activity = ({ repos, now, onSelect }: { repos: GithubRepo[]; now: number | null; onSelect: (r: GithubRepo) => void }) => (
  <ol className="relative">
    {repos.map((repo, i) => (
      <li key={repo.id} className="relative pb-5 pl-7 last:pb-0">
        {i < repos.length - 1 && <span className="absolute bottom-0 left-[5px] top-4 w-0.5 bg-line" aria-hidden="true" />}
        <span
          className="absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-editor ring-2 ring-[var(--border)]"
          style={{ background: languageColor(repo.language) }}
          aria-hidden="true"
        />
        <button type="button" onClick={() => onSelect(repo)} className="group text-left text-sm">
          <span className="text-muted">Pushed to </span>
          <span className="font-semibold text-link group-hover:underline">{repo.name}</span>
          <span className="block font-mono text-xs text-muted" suppressHydrationWarning>
            {now ? timeAgo(repo.pushed_at, now) : formatDate(repo.pushed_at)}
          </span>
        </button>
      </li>
    ))}
  </ol>
);

const GithubPage = ({ user, repos, ok }: InferGetStaticPropsType<typeof getStaticProps>) => {
  const themeType = useThemeType();
  const now = useNow();
  const detailsRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('pushed');
  const [showForks, setShowForks] = useState(false);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [selected, setSelected] = useState<GithubRepo | null>(null);

  const own = useMemo(() => repos.filter((r) => !r.fork), [repos]);
  const stars = own.reduce((sum, r) => sum + r.stargazers_count, 0);

  const languages = useMemo(() => {
    const counts: Record<string, number> = {};
    own.forEach((r) => {
      if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [own]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (showForks ? repos : own).filter(
      (r) =>
        (!language || r.language === language) &&
        (!q || `${r.name} ${r.description ?? ''} ${r.topics.join(' ')}`.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) => {
      if (sort === 'stars') return b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at);
      if (sort === 'name') return a.name.localeCompare(b.name);
      return b.pushed_at.localeCompare(a.pushed_at);
    });
  }, [repos, own, showForks, language, query, sort]);

  const select = (repo: GithubRepo) => {
    setSelected((cur) => (cur?.id === repo.id ? null : repo));
    // On small screens the panel sits above the list — bring it into view.
    if (window.innerWidth < 1024) setTimeout(() => detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const stats = [
    { label: 'Repositories', value: user.public_repos, Icon: VscRepo },
    { label: 'Stars earned', value: stars, Icon: VscStarEmpty },
    { label: 'Followers', value: user.followers, Icon: VscOrganization },
    { label: 'Languages', value: languages.length, Icon: VscGraph },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <p className="font-mono text-sm text-syn-comment"># gitignore.git — source control</p>

      {/* Profile */}
      <section className="vs-card spotlight relative mt-3 overflow-hidden p-6 md:p-8" onMouseMove={spotlight}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0">
            <div className="absolute -inset-1 animate-spin-slow rounded-full bg-[conic-gradient(#39d353,transparent,var(--accent),transparent,#39d353)] opacity-80" aria-hidden="true" />
            <Image src={user.avatar_url} alt={`${user.login} on GitHub`} width={96} height={96} className="relative rounded-full border-4 border-widget" priority />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-4xl font-semibold text-heading">{user.name || user.login}</h1>
            <a href={user.html_url} target="_blank" rel="noopener noreferrer" className="vs-link inline-flex items-center gap-1 font-mono text-sm">
              @{user.login} <VscLinkExternal size={12} />
            </a>
            {user.bio && <p className="mt-2 max-w-2xl">{user.bio}</p>}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {user.location && <span className="flex items-center gap-1"><VscLocation /> {user.location}</span>}
              {user.created_at && <span className="flex items-center gap-1"><VscCalendar /> Joined {formatDate(user.created_at)}</span>}
              <span className="flex items-center gap-1"><VscOrganization /> {user.following} following</span>
            </div>
          </div>
          <a href={user.html_url} target="_blank" rel="noopener noreferrer" className="vs-btn shrink-0 self-start">
            <VscPersonAdd /> Follow
          </a>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-4">
          {stats.map(({ label, value, Icon }) => (
            <div key={label} className="bg-widget p-4">
              <dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-muted"><Icon /> {label}</dt>
              <dd className="mt-1 font-display text-3xl font-semibold text-heading"><CountUp to={value} /></dd>
            </div>
          ))}
        </dl>

        {languages.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-[11px] uppercase tracking-widest text-muted">Languages · click to filter</p>
            <LanguageBar languages={languages} active={language} onPick={setLanguage} />
          </div>
        )}
      </section>

      {!ok && (
        <p className="mt-6 flex items-center gap-2 rounded border border-line p-3 text-sm text-term-yellow">
          <VscWarning /> GitHub isn&apos;t responding right now, so some data may be missing. It refreshes automatically.
        </p>
      )}

      {/* Repositories + side column */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-3xl font-semibold text-heading">Repositories</h2>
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

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <VscSearch className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a repository…"
                aria-label="Find a repository"
                className="vs-input pl-8 font-ui"
              />
            </div>
            <label className="flex items-center gap-2 text-[13px] text-muted">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="vs-input w-auto py-1 font-ui">
                <option value="pushed">Last pushed</option>
                <option value="stars">Stars</option>
                <option value="name">Name</option>
              </select>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted">
              <input type="checkbox" checked={showForks} onChange={(e) => setShowForks(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              Show forks
            </label>
          </div>

          <p className="mt-3 text-xs text-muted" aria-live="polite">
            {visible.length} {visible.length === 1 ? 'repository' : 'repositories'}
            {language && (
              <>
                {' '}in <span className="font-semibold text-editor-fg">{language}</span>{' '}
                <button type="button" onClick={() => setLanguage(null)} className="vs-link">clear</button>
              </>
            )}
          </p>

          {/* Details appear above the list on small screens */}
          <div ref={detailsRef} className="scroll-mt-4 lg:hidden">
            {selected && <div className="mt-4"><RepoDetails repo={selected} now={now} onClose={() => setSelected(null)} /></div>}
          </div>

          {visible.length > 0 ? (
            <div className={layout === 'grid' ? 'mt-4 grid gap-4 sm:grid-cols-2' : 'mt-4 space-y-2'}>
              {visible.map((repo) => (
                <RepoCard key={repo.id} repo={repo} now={now} layout={layout} selected={selected?.id === repo.id} onSelect={select} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-center text-muted">No repositories match.</p>
          )}
        </section>

        <aside className="space-y-8 lg:sticky lg:top-4 lg:self-start">
          <div className="hidden lg:block">
            {selected ? (
              <RepoDetails repo={selected} now={now} onClose={() => setSelected(null)} />
            ) : (
              <div className="rounded-md border border-dashed border-line p-6 text-center text-sm text-muted">
                <VscSourceControl size={28} className="mx-auto mb-2 opacity-60" />
                Select a repository to see details and a clone command.
              </div>
            )}
          </div>

          {own.length > 0 && (
            <Reveal>
              <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted">
                <VscHistory /> Recent activity
              </h2>
              <Activity repos={own.slice(0, 6)} now={now} onSelect={select} />
            </Reveal>
          )}
        </aside>
      </div>

      {/* Contributions */}
      <Reveal as="section" className="mt-12">
        <h2 className="mb-4 font-display text-3xl font-semibold text-heading">Contributions</h2>
        <div className="vs-card flex justify-center overflow-x-auto p-5 text-sm">
          <GitHubCalendar username={user.login} theme={CALENDAR_THEME} colorScheme={themeType} showColorLegend={false} />
        </div>
      </Reveal>
    </div>
  );
};

export const getStaticProps: GetStaticProps<GithubData> = async () => {
  const data = await fetchGithub(profile.github, profile.avatar);
  return {
    props: data,
    // Retry sooner if GitHub was unreachable.
    revalidate: data.ok ? 600 : 60,
  };
};

export default GithubPage;
