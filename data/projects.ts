/**
 * PROJECTS
 * --------
 * `image`: screenshot URL (2:1 works best). Hosts must be listed in
 *          next.config.js → images.domains, or put the file in /public/projects.
 * `source_code` / `demo`: leave as '' to hide the link.
 * `tags`: lowercase; colours come from `tagColors` below.
 * `featured`: true shows the project first and larger.
 */
import type { Project } from '../types/content';
export const projects: Project[] = [
  {
    id: 1,
    name: 'Bullnose Analysis',
    image: 'https://i.ibb.co/mTtvrH7/BULLNOSE.png',
    description: 'A platform for stock market analysis.',
    tags: ['python', 'streamlit', 'angelone'],
    source_code: '',
    demo: '',
    featured: true,
  },
  {
    id: 2,
    name: 'Intelligence Mesh',
    image: 'https://i.ibb.co/q1fsG7J/INtelligence-Mesh.png',
    description: 'A platform for marketing professionals.',
    tags: ['html', 'css', 'bootstrap', 'ajax', 'python', 'django'],
    source_code: '',
    demo: '',
  },
  {
    id: 3,
    name: 'Genetic',
    image: 'https://i.ibb.co/kXV0y90/Genetic.png',
    description: 'Hospital Management System for doctors, nurses and patients with a genetic algorithm.',
    tags: ['html', 'css', 'bootstrap', 'ajax', 'python', 'django'],
    source_code: 'https://github.com/mrkaushal/Genetic',
    demo: 'https://genetic-hms.vercel.app/',
  },
  {
    id: 4,
    name: 'VS Code Portfolio',
    image: 'https://i.ibb.co/6vZMnQL/VS-Code-Portfolio.png',
    description: 'A Visual Studio Code themed developer portfolio built with Next.js and Tailwind CSS.',
    tags: ['next', 'tailwind'],
    source_code: 'https://github.com/mrkaushal/Portfolio',
    demo: 'https://kaushalpatel.info',
  },
  {
    id: 5,
    name: 'SPECE',
    image: 'https://i.ibb.co/18ZmMGn/SPECE.png',
    description:
      'The Spese Portfolio Theme is intended to make it quick and easy for everyone to create their portfolio website.',
    tags: ['html', 'css', 'jekyll', 'netlify'],
    source_code: 'https://github.com/getlocalhost/Spese',
    demo: 'https://getlocalhost.github.io/Spese',
  },
];

// Border colour for each tag (any CSS colour). Missing tags use the theme border.
export const tagColors: Record<string, string> = {
  python: '#3776ab',
  django: '#44b78b',
  html: '#e34f26',
  css: '#1572b6',
  bootstrap: '#7952b3',
  ajax: '#ff4154',
  next: '#888888',
  tailwind: '#06b6d4',
  jekyll: '#cc0000',
  netlify: '#00c7b7',
  streamlit: '#ff4b4b',
  angelone: '#0f54e8',
};

export default projects;
