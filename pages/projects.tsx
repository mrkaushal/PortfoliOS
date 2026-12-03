import { useMemo, useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import ProjectCard from '../components/ProjectCard';
import { Reveal } from '../components/ui';
import type { Project } from '../types/content';
import { getProjects } from './api/projects';

const ProjectsPage = ({ projects }: InferGetStaticPropsType<typeof getStaticProps>) => {
  const [category, setCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    projects.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1));
    return [['All', projects.length] as [string, number], ...Object.entries(counts)];
  }, [projects]);

  const visible = category === 'All' ? projects : projects.filter((p) => p.category === category);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <p className="font-mono text-sm italic text-syn-comment">{"// Work that runs businesses — AI products, management systems and websites"}</p>
      <h1 className="mt-1 font-mono text-2xl text-heading md:text-3xl">
        <span className="text-syn-keyword">export const</span>{' '}
        <span className="text-syn-fn">projects</span> <span className="text-syn-punct">=</span>{' '}
        <span className="text-syn-number">{visible.length}</span>
        <span className="text-syn-punct">;</span>
      </h1>

      <div className="mt-6 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by category">
        {categories.map(([name, count]) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={category === name}
            onClick={() => setCategory(name)}
            className="tab-pill border border-line"
          >
            {name} <span className="ml-1 text-[11px] opacity-60">{count}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((project, i) => (
          <Reveal key={project.id} delay={(i % 3) * 80}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-muted">
        Full case studies with screenshots are on{' '}
        <a href="https://kaushalpatel.com/portfolio/" target="_blank" rel="noopener noreferrer" className="vs-link">
          kaushalpatel.com/portfolio
        </a>
        .
      </p>
    </div>
  );
};

export const getStaticProps: GetStaticProps<{ projects: Project[] }> = async () => {
  const projects = getProjects();

  return {
    props: { projects },
  };
};

export default ProjectsPage;
