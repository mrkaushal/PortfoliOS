import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import ProjectCard from '../components/ProjectCard';
import type { Project } from '../types/content';
import { getProjects } from './api/projects';

const ProjectsPage = ({ projects }: InferGetStaticPropsType<typeof getStaticProps>) => {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <p className="font-mono text-sm italic text-syn-comment">{"// Stuff I've built so far — or am building"}</p>
      <h1 className="mt-1 font-mono text-2xl text-heading md:text-3xl">
        <span className="text-syn-keyword">export const</span>{' '}
        <span className="text-syn-fn">projects</span> <span className="text-syn-punct">=</span>{' '}
        <span className="text-syn-number">{projects.length}</span>
        <span className="text-syn-punct">;</span>
      </h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
};

export const getStaticProps: GetStaticProps<{ projects: Project[] }> = async () => {
  const projects = getProjects();

  return {
    props: { projects },
  };
}

export default ProjectsPage;
