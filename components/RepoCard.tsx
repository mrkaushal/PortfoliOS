import { VscRepo, VscRepoForked, VscStarEmpty, VscArchive } from 'react-icons/vsc';
import { spotlight } from './ui';
import { languageColor, timeAgo, formatDate } from '../lib/github';
import type { GithubRepo } from '../types/content';

export const LanguageDot = ({ language }: { language: string | null }) =>
  language ? (
    <span className="flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: languageColor(language) }} aria-hidden="true" />
      {language}
    </span>
  ) : null;

interface RepoCardProps {
  repo: GithubRepo;
  selected?: boolean;
  onSelect?: (repo: GithubRepo) => void;
  layout?: 'grid' | 'list';
  /** Current time in ms, or null before mount (then an absolute date is shown). */
  now: number | null;
}

const RepoCard = ({ repo, selected = false, onSelect, layout = 'grid', now }: RepoCardProps) => {
  const updated = now ? `Updated ${timeAgo(repo.pushed_at, now)}` : `Updated ${formatDate(repo.pushed_at)}`;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(repo)}
      onMouseMove={spotlight}
      aria-pressed={selected}
      className={`vs-card spotlight group flex w-full text-left transition ${
        layout === 'list' ? 'items-center gap-4 p-3' : 'h-full flex-col p-4 hover:-translate-y-0.5'
      } ${selected ? 'border-accent ring-1 ring-[var(--accent)]' : 'hover:border-accent'}`}
    >
      <div className={layout === 'list' ? 'min-w-0 flex-1' : 'flex flex-1 flex-col'}>
        <h3 className="flex items-center gap-2 font-semibold text-link">
          {repo.fork ? <VscRepoForked className="shrink-0 text-muted" /> : <VscRepo className="shrink-0 text-muted" />}
          <span className="truncate group-hover:underline">{repo.name}</span>
          {repo.archived && (
            <span className="flex items-center gap-1 rounded-full border border-line px-1.5 text-[10px] font-normal text-muted">
              <VscArchive /> archived
            </span>
          )}
          {repo.fork && <span className="rounded-full border border-line px-1.5 text-[10px] font-normal text-muted">fork</span>}
        </h3>
        <p className={`mt-1.5 text-sm text-muted ${layout === 'list' ? 'truncate' : 'flex-1'}`}>
          {repo.description || 'No description provided.'}
        </p>
        {layout === 'grid' && repo.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {repo.topics.slice(0, 4).map((t) => (
              <span key={t} className="rounded-full bg-list-hover px-2 py-0.5 text-[11px] text-link">{t}</span>
            ))}
          </div>
        )}
      </div>
      <div
        className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted ${
          layout === 'list' ? 'shrink-0 justify-end' : 'mt-4'
        }`}
      >
        <LanguageDot language={repo.language} />
        {repo.stargazers_count > 0 && (
          <span className="flex items-center gap-1" title="Stars"><VscStarEmpty /> {repo.stargazers_count}</span>
        )}
        {repo.forks > 0 && (
          <span className="flex items-center gap-1" title="Forks"><VscRepoForked /> {repo.forks}</span>
        )}
        <span suppressHydrationWarning>{updated}</span>
      </div>
    </button>
  );
};

export default RepoCard;
