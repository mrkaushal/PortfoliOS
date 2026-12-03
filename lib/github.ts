/**
 * GitHub data for the /github page. Fetched at build time (and re-fetched every
 * 10 minutes by ISR). Set GITHUB_TOKEN to raise the API rate limit (optional).
 */
import type { GithubRepo, GithubUser } from '../types/content';

const API = 'https://api.github.com';

const headers = (): HeadersInit => ({
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

/* eslint-disable @typescript-eslint/no-explicit-any */
const toUser = (u: any, fallback: GithubUser): GithubUser => ({
  login: u.login ?? fallback.login,
  name: u.name ?? null,
  bio: u.bio ?? null,
  location: u.location ?? null,
  avatar_url: u.avatar_url ?? fallback.avatar_url,
  html_url: u.html_url ?? fallback.html_url,
  public_repos: u.public_repos ?? 0,
  followers: u.followers ?? 0,
  following: u.following ?? 0,
  created_at: u.created_at ?? null,
});

const toRepo = (r: any): GithubRepo => ({
  id: r.id,
  name: r.name,
  full_name: r.full_name,
  description: r.description ?? null,
  html_url: r.html_url,
  clone_url: r.clone_url,
  homepage: r.homepage || null,
  language: r.language ?? null,
  topics: Array.isArray(r.topics) ? r.topics : [],
  watchers: r.watchers_count ?? 0,
  forks: r.forks_count ?? 0,
  stargazers_count: r.stargazers_count ?? 0,
  open_issues_count: r.open_issues_count ?? 0,
  fork: Boolean(r.fork),
  archived: Boolean(r.archived),
  created_at: r.created_at,
  pushed_at: r.pushed_at ?? r.updated_at,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface GithubData {
  user: GithubUser;
  repos: GithubRepo[];
  /** False when the API could not be reached (page shows a notice). */
  ok: boolean;
}

export const fetchGithub = async (username: string, avatar: string): Promise<GithubData> => {
  const fallback: GithubUser = {
    login: username,
    name: null,
    bio: null,
    location: null,
    avatar_url: avatar,
    html_url: `https://github.com/${username}`,
    public_repos: 0,
    followers: 0,
    following: 0,
    created_at: null,
  };

  try {
    const [userRes, repoRes] = await Promise.all([
      fetch(`${API}/users/${username}`, { headers: headers() }),
      fetch(`${API}/users/${username}/repos?per_page=100&sort=pushed`, { headers: headers() }),
    ]);
    const user = userRes.ok ? toUser(await userRes.json(), fallback) : fallback;
    const raw = repoRes.ok ? await repoRes.json() : [];
    const repos = Array.isArray(raw) ? raw.map(toRepo) : [];
    return { user, repos, ok: userRes.ok && repoRes.ok };
  } catch (error) {
    console.error('Failed to fetch GitHub data:', error);
    return { user: fallback, repos: [], ok: false };
  }
};

/** GitHub's language colours (linguist) for the languages most likely to appear. */
export const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  PHP: '#4F5D95',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Swift: '#F05138',
  Dart: '#00B4AB',
  Vue: '#41b883',
  Shell: '#89e051',
  Dockerfile: '#384d54',
};

export const languageColor = (language: string | null): string =>
  (language && LANGUAGE_COLORS[language]) || '#8b949e';

/** "3 days ago"-style text. `now` is passed in so server and client render the same. */
export const timeAgo = (iso: string, now: number): string => {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, 'year'],
    [60 * 60 * 24 * 30, 'month'],
    [60 * 60 * 24 * 7, 'week'],
    [60 * 60 * 24, 'day'],
    [60 * 60, 'hour'],
    [60, 'minute'],
  ];
  for (const [size, name] of units) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso)
  );
