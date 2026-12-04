/**
 * NAVIGATION ("files" in the editor)
 * ----------------------------------
 * Each page appears as a file in the explorer, tabs, breadcrumbs, command
 * palette, terminal `ls`, and sitemap. `icon` is a path inside /public.
 * `description` is the page's SEO meta description.
 */
import type { FileEntry } from '../types/content';
export const files: FileEntry[] = [
  {
    name: 'home.jsx',
    path: '/',
    icon: '/react_icon.svg',
    title: 'Home',
    description: null, // home uses the site description from data/site.js
  },
  {
    name: 'about.html',
    path: '/about',
    icon: '/html_icon.svg',
    title: 'About',
    description: 'About Kaushal Patel: experience, education and skills in Python, Django, Next.js and data analysis.',
  },
  {
    name: 'resume.pdf',
    path: '/resume',
    icon: '/pdf.png',
    title: 'Resume',
    description: "Kaushal Patel's resume: work experience, education and skills. View online or download the PDF.",
  },
  {
    name: 'contact.css',
    path: '/contact',
    icon: '/css_icon.svg',
    title: 'Contact',
    description: 'Get in touch with Kaushal Patel for freelance projects, collaborations or opportunities.',
  },
  {
    name: 'projects.js',
    path: '/projects',
    icon: '/js_icon.svg',
    title: 'Projects',
    description: 'Projects built by Kaushal Patel with Python, Django, Streamlit, Next.js and more.',
  },
  {
    name: 'articles.rss',
    path: '/articles',
    icon: '/rss_icon.svg',
    title: 'Articles',
    description: 'LinkedIn posts and blog articles by Kaushal Patel: AI products, Python, Django, web development and deployment.',
  },
  {
    name: 'gitignore.git',
    path: '/github',
    icon: '/git_icon.svg',
    title: 'GitHub',
    description: "Kaushal Patel's latest GitHub repositories and contribution activity.",
  },
  {
    name: 'CHANGELOG.md',
    path: '/changelog',
    icon: '/markdown_icon.svg',
    title: 'Changelog',
    description: "What's new in PortfoliOS, Kaushal Patel's portfolio: new features, changes and fixes in each release.",
  },
];

// Lives under the `.vscode` folder in the explorer.
export const settingsFile: FileEntry = {
  name: 'settings.json',
  path: '/settings',
  icon: '/json_icon.svg',
  title: 'Settings',
  description: 'Customise PortfoliOS: colour theme, fonts, motion and layout.',
};

export const allFiles: FileEntry[] = [...files, settingsFile];

export const findFile = (path: string): FileEntry | undefined => allFiles.find((f) => f.path === path);
