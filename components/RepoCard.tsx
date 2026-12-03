import { VscRepo, VscEye, VscRepoForked, VscStarEmpty, VscGithubAlt, VscLinkExternal } from 'react-icons/vsc';

import type { GithubRepo } from '../types/content';

const RepoCard = ({ repo }: { repo: GithubRepo }) => {
  return (
    <article className="vs-card flex flex-col p-4 hover:border-accent">
      <h3 className="flex items-center gap-2 font-semibold text-link">
        <VscRepo className="shrink-0 text-muted" />
        <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">
          {repo.name}
        </a>
      </h3>
      <p className="mt-2 flex-1 text-sm text-muted">{repo.description || 'No description provided.'}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <div className="flex items-center gap-4">
          {repo.language && <span className="text-editor-fg">{repo.language}</span>}
          <span className="flex items-center gap-1" title="Watchers">
            <VscEye /> {repo.watchers}
          </span>
          <span className="flex items-center gap-1" title="Forks">
            <VscRepoForked /> {repo.forks}
          </span>
          <span className="flex items-center gap-1" title="Stars">
            <VscStarEmpty /> {repo.stargazers_count}
          </span>
        </div>
        <div className="flex items-center gap-2 text-editor-fg">
          <a href={repo.html_url} target="_blank" rel="noopener noreferrer" aria-label={`${repo.name} on GitHub`} className="hover:text-accent">
            <VscGithubAlt size={16} />
          </a>
          {repo.homepage && (
            <a href={repo.homepage} target="_blank" rel="noopener noreferrer" aria-label={`${repo.name} website`} className="hover:text-accent">
              <VscLinkExternal size={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default RepoCard;
