/**
 * All site content lives in this folder — edit the individual files:
 *
 *   site.js        SEO: site URL, titles, description, share image
 *   profile.js     name, roles, summary, email, location, resume links
 *   experience.js  work history
 *   education.js   education history
 *   skills.js      skill groups
 *   socials.js     social / contact links
 *   projects.js    projects + tag colours
 *   navigation.js  pages shown as "files" in the editor
 *   themes.js      colour theme catalogue
 *
 * Components import from here: `import { profile, projects } from '../data'`.
 */
import type { Period } from '../types/content';
import site from './site';
import profile from './profile';
import experience from './experience';
import education from './education';
import skills from './skills';
import socials from './socials';
import { projects, tagColors, tagColor } from './projects';

export { site, profile, experience, education, skills, socials, projects, tagColors, tagColor };
export { files, settingsFile, allFiles, findFile } from './navigation';
export type {
  SiteConfig,
  Profile,
  Period,
  Experience,
  Education,
  Skills,
  Social,
  Project,
  ProjectCategory,
  FileEntry,
  Theme,
  ThemeType,
  SettingDefinition,
  SettingValue,
  Settings,
  LinkedInPost,
  FeedItem,
  FeedSource,
  GithubUser,
  GithubRepo,
  PageSeo,
} from '../types/content';

/* ---- Derived helpers (no need to edit) ---- */

export const period = ({ start, end }: Period): string =>
  start === end ? `${start}` : `${start} — ${end === null || end === undefined ? 'Present' : end}`;

const allYears = [...experience, ...education].map((e) => e.start);

// Numbers shown in the home page stats; all calculated from the data above.
export const stats = {
  since: Math.min(...allYears),
  projects: projects.length,
  roles: experience.length,
  skills: Object.values(skills).flat().length,
};
