/**
 * CHANGELOG
 * ---------
 * Releases shown on the Changelog page, newest first. To add one, copy an entry
 * to the top and bump `version` in package.json to match.
 *
 * `type` is one of: added, changed, fixed, removed.
 * `href` is optional and links the change to a page on this site.
 */
import type { Release } from '../types/content';

const changelog: Release[] = [
  {
    version: '0.4.0',
    date: '2026-12-04',
    title: 'Contribution skyline and a file playground',
    changes: [
      { type: 'added', text: 'A 3D skyline of my GitHub contributions that you can rotate, replay and explore by year.', href: '/github' },
      { type: 'added', text: 'Close home.jsx and the site’s files tumble in, ready to open or throw around.', href: '/welcome' },
      { type: 'added', text: 'This changelog.' },
      { type: 'added', text: 'The latest articles on the home page, and an articles command in the terminal.', href: '/' },
      { type: 'changed', text: 'Contact form messages can be delivered by email as well as to Notion.', href: '/contact' },
      { type: 'changed', text: 'Articles now come from my blog instead of dev.to.', href: '/articles' },
      { type: 'changed', text: 'articles.json is now articles.rss, so it no longer looks like settings.json.' },
      { type: 'changed', text: 'Pages load faster, with fonts served from this site and smaller images.' },
      { type: 'fixed', text: 'Closing the last tab no longer leaves its page on screen.' },
      { type: 'removed', text: 'The previous contribution calendar. Its grid lives on as a view of the new chart.' },
    ],
  },
  {
    version: '0.3.0',
    date: '2026-12-03',
    title: 'LinkedIn posts and a newer engine',
    changes: [
      { type: 'added', text: 'The Articles page can show LinkedIn posts alongside dev.to articles.', href: '/articles' },
      { type: 'changed', text: 'Upgraded to Next.js 16 and React 19.' },
      { type: 'added', text: 'Security headers on every page.' },
      { type: 'removed', text: 'The old bookmarks page and unused images.' },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-12-03',
    title: 'Rebuilt as PortfoliOS',
    changes: [
      { type: 'added', text: 'A working terminal, a command palette and tabs you can close.' },
      { type: 'added', text: 'Ten colour themes and a settings page that changes the site.', href: '/settings' },
      { type: 'added', text: 'Eight project case studies with category filters.', href: '/projects' },
      { type: 'added', text: 'A title bar that matches your operating system.' },
      { type: 'changed', text: 'Redesigned every page and rebuilt the site with TypeScript and Tailwind CSS.' },
      { type: 'changed', text: 'The GitHub page now has repository search, sorting and language filters.', href: '/github' },
      { type: 'fixed', text: 'The contact form, and a crash on the Articles page.', href: '/contact' },
    ],
  },
  {
    version: '0.1.0',
    date: '2022-06-06',
    title: 'First version',
    changes: [
      { type: 'added', text: 'A portfolio that looks like VS Code, with About, Projects, Articles, GitHub, Resume and Contact pages.' },
    ],
  },
];

export default changelog;
