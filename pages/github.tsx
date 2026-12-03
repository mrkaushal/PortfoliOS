import { useEffect, useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import Image from 'next/image';
import GitHubCalendar from 'react-github-calendar';
import { VscRepo, VscOrganization, VscLocation, VscLinkExternal } from 'react-icons/vsc';
import RepoCard from '../components/RepoCard';
import { themes, getTheme } from '../data/themes';
import { profile } from '../data';
import type { GithubRepo, GithubUser, ThemeType } from '../types/content';

type CalendarTheme = { level0: string; level1: string; level2: string; level3: string; level4: string };

const CALENDAR: Record<ThemeType, CalendarTheme> = {
  dark: { level0: '#161b22', level1: '#0e4429', level2: '#006d32', level3: '#26a641', level4: '#39d353' },
  light: { level0: '#ebe5d9', level1: '#d9c7a6', level2: '#c4a576', level3: '#a2804f', level4: '#7a5c32' },
};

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

const GithubPage = ({ repos, user }: InferGetStaticPropsType<typeof getStaticProps>) => {
  const themeType = useThemeType();

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <section className="vs-card flex flex-wrap items-center gap-5 p-5">
        <Image
          src={user.avatar_url}
          alt={user.login}
          width={72}
          height={72}
          className="rounded-full"
        />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold text-heading">{user.name || user.login}</h1>
          <a
            href={`https://github.com/${user.login}`}
            target="_blank"
            rel="noopener noreferrer"
            className="vs-link inline-flex items-center gap-1 text-sm"
          >
            @{user.login} <VscLinkExternal size={12} />
          </a>
          {user.bio && <p className="mt-1 text-sm text-muted">{user.bio}</p>}
        </div>
        <dl className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-1.5">
            <VscRepo className="text-accent" />
            <dt className="sr-only">Repositories</dt>
            <dd>
              <b className="text-heading">{user.public_repos}</b> repos
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <VscOrganization className="text-accent" />
            <dt className="sr-only">Followers</dt>
            <dd>
              <b className="text-heading">{user.followers}</b> followers
            </dd>
          </div>
          {user.location && (
            <div className="flex items-center gap-1.5">
              <VscLocation className="text-accent" />
              <dt className="sr-only">Location</dt>
              <dd>{user.location}</dd>
            </div>
          )}
        </dl>
      </section>

      <h2 className="vs-h2 mt-10">Latest Updated Repositories</h2>
      {repos.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {repos.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      ) : (
        <p className="text-muted">GitHub is not responding right now — try again in a minute.</p>
      )}

      <h2 className="vs-h2 mt-10">Contributions</h2>
      <div className="vs-card flex justify-center overflow-x-auto p-5 text-sm">
        <GitHubCalendar username={user.login} theme={CALENDAR[themeType]} hideColorLegend />
      </div>
    </div>
  );
};

export const getStaticProps: GetStaticProps<{ repos: GithubRepo[]; user: GithubUser }> = async () => {
  // Fallbacks keep the page rendering when the GitHub API is rate-limited.
  let user: GithubUser = {
    login: profile.github,
    avatar_url: profile.avatar,
    public_repos: '—',
    followers: '—',
  };
  let repos: GithubRepo[] = [];

  try {
    const userRes = await fetch(`https://api.github.com/users/${profile.github}`);
    if (userRes.ok) user = await userRes.json();

    const repoRes = await fetch(
      `https://api.github.com/users/${profile.github}/repos?sort=updated&per_page=6`
    );
    const data = await repoRes.json();
    if (Array.isArray(data)) repos = data;
  } catch (error) {
    console.error('Failed to fetch GitHub data:', error);
  }

  return {
    props: { repos, user },
    revalidate: 600,
  };
}

export default GithubPage;
