/**
 * PROJECTS
 * --------
 * Mirrors the case studies on https://kaushalpatel.com/portfolio/.
 *
 * `image`: put screenshots in /public/projects (2:1 or 16:10 works best).
 * `source_code` / `demo` / `case_study`: leave as '' to hide that link.
 * `tags`: main technologies; colours come from `tagColors` below.
 * `featured`: true shows the project on the home page.
 * Order here = order on the site.
 */
import type { Project } from '../types/content';

const CASE_STUDY = 'https://kaushalpatel.com/portfolio-archive';

export const projects: Project[] = [
  {
    id: 1,
    name: 'ListingPilot AI',
    image: '/projects/listingpilot-ai.jpg',
    description:
      'An AI SaaS that turns product photos and basic details into SEO-optimised, marketplace-ready listings and images for Amazon, Flipkart, Meesho and Shopify.',
    category: 'AI/ML',
    year: 2026,
    tags: ['Next.js', 'TypeScript', 'FastAPI', 'PostgreSQL', 'pgvector', 'OpenAI API', 'Celery'],
    source_code: '',
    demo: '',
    case_study: `${CASE_STUDY}/ai-ecommerce-product-listing-generator/`,
    featured: true,
  },
  {
    id: 2,
    name: 'AI Resume Analyzer & Job Matcher',
    image: '/projects/ai-resume-analyzer.jpg',
    description:
      'ATS-style resume scoring, explainable job matches, skill-gap analysis, AI rewrites and candidate ranking for recruiters.',
    category: 'AI/ML',
    year: 2026,
    tags: ['Next.js', 'TypeScript', 'FastAPI', 'LangChain', 'spaCy', 'pgvector'],
    source_code: '',
    demo: '',
    case_study: `${CASE_STUDY}/ai-resume-analyzer-job-matcher/`,
    featured: true,
  },
  {
    id: 3,
    name: 'Ecourge Innovations Website',
    image: '/projects/ecourge.jpg',
    description:
      'The website of my IT consultancy, built in Next.js and Tailwind CSS: a live product hero, goal picker, 15 industry pages, a project brief builder and dark mode.',
    category: 'Website',
    year: 2026,
    tags: ['Next.js', 'React', 'Tailwind CSS', 'JSON-LD', 'Vercel'],
    source_code: '',
    demo: 'https://ecourge.com/',
    case_study: `${CASE_STUDY}/ecourge-innovations-website/`,
    featured: true,
  },
  {
    id: 4,
    name: 'kaushalpatel.com',
    image: '/projects/kaushalpatel-com.jpg',
    description:
      'My personal website in Next.js: free tools, an installable app, bento mode, a reading room, live GitHub stats and a terminal.',
    category: 'Website',
    year: 2026,
    tags: ['Next.js', 'TypeScript', 'CSS Modules', 'GitHub API', 'PWA', 'Vercel'],
    source_code: '',
    demo: 'https://kaushalpatel.com/',
    case_study: `${CASE_STUDY}/kaushalpatel-com-personal-website/`,
  },
  {
    id: 5,
    name: 'Mahavir Fashion B2B Wholesale Ecosystem',
    image: '/projects/mahavir-fashion.jpg',
    description:
      'A B2B wholesale portal for a textile brand: buyer dashboard, catalogue and orders, plus an admin production management system — built full-stack.',
    category: 'Management System',
    year: 2026,
    tags: ['Node.js', 'Express', 'TypeScript', 'PostgreSQL', 'Prisma', 'AWS S3'],
    source_code: 'https://github.com/mrkaushal/MahavirFashion_Backend',
    demo: '',
    case_study: `${CASE_STUDY}/mahavir-fashion-b2b-wholesale-portal/`,
  },
  {
    id: 6,
    name: 'ReturnDeskEnv',
    image: '/projects/returndeskenv.jpg',
    description:
      'An OpenEnv reinforcement-learning environment for e-commerce ops: train AI agents on fraud detection, returns and multi-step decision workflows.',
    category: 'AI/ML',
    year: 2026,
    tags: ['Python', 'FastAPI', 'Pydantic', 'OpenEnv', 'Hugging Face', 'Docker'],
    source_code: 'https://github.com/mrkaushal/ReturnDeskEnv',
    demo: '',
    case_study: `${CASE_STUDY}/returndeskenv-reinforcement-learning-for-e-commerce-ops/`,
  },
  {
    id: 7,
    name: 'PortfoliOS',
    image: '/projects/portfolios.jpg',
    description:
      'This site: a portfolio that works like an OS — VS Code-inspired, with a terminal, command palette, themes and live GitHub data and a blog + LinkedIn feed.',
    category: 'Website',
    year: 2026,
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GitHub API', 'Vercel'],
    source_code: 'https://github.com/mrkaushal/Portfolio',
    demo: 'https://web.kaushalpatel.com/',
    case_study: `${CASE_STUDY}/vs-code-themed-developer-portfolio/`,
  },
  {
    id: 8,
    name: 'Genetic — Hospital Management System',
    image: '/projects/genetic.png',
    description:
      'A secure hospital management system with role-based portals for admins, doctors, receptionists and patients: appointments, records and operations.',
    category: 'Management System',
    year: 2021,
    tags: ['Python', 'Django'],
    source_code: '',
    demo: 'https://genetic-hms.vercel.app/',
    case_study: `${CASE_STUDY}/genetic-next-gen-hospital-management-system-hms/`,
  },
];

// Tag border colours (any CSS colour), matched case-insensitively. Missing tags use the theme border.
export const tagColors: Record<string, string> = {
  'next.js': '#888888',
  react: '#61dafb',
  typescript: '#3178c6',
  javascript: '#f1e05a',
  'tailwind css': '#06b6d4',
  'css modules': '#563d7c',
  python: '#3776ab',
  django: '#44b78b',
  fastapi: '#009688',
  pydantic: '#e92063',
  'node.js': '#5fa04e',
  express: '#888888',
  postgresql: '#336791',
  prisma: '#5a67d8',
  pgvector: '#336791',
  'openai api': '#10a37f',
  langchain: '#1c3c3c',
  spacy: '#09a3d5',
  celery: '#a9cc54',
  openenv: '#ee4c2c',
  'hugging face': '#ffd21e',
  docker: '#2496ed',
  'aws s3': '#ff9900',
  'github api': '#888888',
  'dev.to api': '#888888',
  'json-ld': '#f0a500',
  pwa: '#5a0fc8',
  vercel: '#888888',
};

export const tagColor = (tag: string): string | undefined => tagColors[tag.toLowerCase()];

export default projects;
