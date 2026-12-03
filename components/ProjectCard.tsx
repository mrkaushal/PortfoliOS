import { useState } from 'react';
import Image from 'next/image';
import { VscGithubAlt, VscLinkExternal } from 'react-icons/vsc';
import { tagColors } from '../data';
import type { Project } from '../types/content';

// Project screenshot with a text fallback when the image host is unavailable.
export const ProjectImage = ({ project, className = '' }: { project: Project; className?: string }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative aspect-[2/1] overflow-hidden bg-list-hover ${className}`}>
      {failed ? (
        <div className="flex h-full items-center justify-center font-display text-3xl text-accent">{project.name}</div>
      ) : (
        <Image
          src={project.image}
          alt={`${project.name} screenshot`}
          layout="fill"
          objectFit="cover"
          onError={() => setFailed(true)}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </div>
  );
};

const ProjectCard = ({ project }: { project: Project }) => {
  return (
    <article className="vs-card group flex flex-col overflow-hidden hover:border-accent">
      <ProjectImage project={project} className="border-b border-line" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-heading">{project.name}</h3>
        <p className="mt-1 text-sm text-muted">{project.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border px-2 py-0.5 font-mono text-[11px]"
              style={{ borderColor: tagColors[tag] || 'var(--border)' }}
            >
              {tag}
            </span>
          ))}
        </div>
        {(project.source_code || project.demo) && (
          <div className="mt-auto flex gap-4 pt-4 text-sm">
            {project.source_code && (
              <a href={project.source_code} target="_blank" rel="noopener noreferrer" className="vs-link flex items-center gap-1.5">
                <VscGithubAlt /> Source Code
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="vs-link flex items-center gap-1.5">
                <VscLinkExternal /> Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default ProjectCard;
