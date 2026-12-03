import { useState } from 'react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { VscGithubAlt, VscLinkExternal, VscBook } from 'react-icons/vsc';
import { spotlight } from './ui';
import { tagColor } from '../data';
import type { Project } from '../types/content';

// Project screenshot with a text fallback when the image can't load.
export const ProjectImage = ({ project, className = '' }: { project: Project; className?: string }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative aspect-[16/10] overflow-hidden bg-list-hover ${className}`}>
      {failed ? (
        <div className="flex h-full items-center justify-center p-4 text-center font-display text-2xl text-accent">{project.name}</div>
      ) : (
        <Image
          src={project.image}
          alt={`${project.name} screenshot`}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          onError={() => setFailed(true)}
          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </div>
  );
};

const LinkButton = ({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="vs-link flex items-center gap-1.5">
    {icon} {children}
  </a>
);

const ProjectCard = ({ project }: { project: Project }) => {
  return (
    <article className="vs-card spotlight group flex flex-col overflow-hidden hover:border-accent" onMouseMove={spotlight}>
      <div className="relative">
        <ProjectImage project={project} className="border-b border-line" />
        <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
          {project.category} · {project.year}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-heading group-hover:text-accent">{project.name}</h3>
        <p className="mt-1 text-sm text-muted">{project.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border px-2 py-0.5 font-mono text-[11px]"
              style={{ borderColor: tagColor(tag) || 'var(--border)' }}
            >
              {tag}
            </span>
          ))}
        </div>
        {(project.source_code || project.demo || project.case_study) && (
          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm">
            {project.case_study && <LinkButton href={project.case_study} icon={<VscBook />}>Case study</LinkButton>}
            {project.demo && <LinkButton href={project.demo} icon={<VscLinkExternal />}>Live demo</LinkButton>}
            {project.source_code && <LinkButton href={project.source_code} icon={<VscGithubAlt />}>Source</LinkButton>}
          </div>
        )}
      </div>
    </article>
  );
};

export default ProjectCard;
