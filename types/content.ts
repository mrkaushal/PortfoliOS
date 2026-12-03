/**
 * Types for everything in /data. Editors (VS Code, WebStorm…) use these to
 * autocomplete fields and flag mistakes while you edit your content.
 */

export interface SiteConfig {
  url: string;
  name: string;
  titleTemplate: string;
  defaultTitle: string;
  description: string;
  keywords: string[];
  locale: string;
  language: string;
  ogImage: string;
  twitterHandle: string;
  themeColor: string;
}

export interface Profile {
  name: string;
  roles: string[];
  /** Derived from `roles` — first two joined. */
  role: string;
  tagline: string;
  summary: string[];
  location: string;
  /** IANA time zone, e.g. "Asia/Kolkata". */
  timezone: string;
  email: string;
  /** Short availability line; empty string hides it. */
  status: string;
  github: string;
  devto: string;
  avatar: string;
  resume: {
    view: string;
    download: string;
  };
}

/** A dated entry. `end: null` means "Present". */
export interface Period {
  start: number;
  end: number | null;
}

export interface Experience extends Period {
  company: string;
  logo: string | null;
  role: string;
  description: string;
  tags?: string[];
}

export interface Education extends Period {
  school: string;
  logo: string;
  degree: string;
  grade: string;
  description: string;
}

export type Skills = Record<string, string[]>;

export type SocialName =
  | 'website'
  | 'email'
  | 'github'
  | 'linkedin'
  | 'twitter'
  | 'instagram'
  | 'telegram'
  | 'devto'
  | (string & {});

export interface Social {
  social: SocialName;
  link: string;
  href: string;
}

export type ProjectCategory = 'AI/ML' | 'Website' | 'Management System' | (string & {});

export interface Project {
  id: number;
  name: string;
  /** Path in /public (e.g. /projects/x.jpg) or a URL from a host in next.config.js. */
  image: string;
  description: string;
  category: ProjectCategory;
  year: number;
  /** Main technologies, shown as tags (colours in `tagColors`). */
  tags: string[];
  /** '' hides the link. */
  source_code: string;
  /** '' hides the link. */
  demo: string;
  /** Full write-up, e.g. on kaushalpatel.com. '' hides the link. */
  case_study: string;
  featured?: boolean;
}

export interface FileEntry {
  name: string;
  path: string;
  icon: string;
  title: string;
  /** SEO meta description; null falls back to the site description. */
  description: string | null;
}

export type ThemeType = 'dark' | 'light';

export interface Theme {
  id: string;
  name: string;
  publisher: string;
  type: ThemeType;
  description: string;
  preview: { bg: string; side: string; accent: string; a: string; b: string; c: string };
}

export type SettingValue = string | boolean;

export interface SettingDefinition {
  id: string;
  category: string;
  title: string;
  description: string;
  type: 'select' | 'boolean';
  options?: string[];
  default: SettingValue;
}

export type Settings = Record<string, SettingValue>;

/** A dev.to article, trimmed to the fields the site uses. */
export interface Article {
  id: number;
  title: string;
  description: string;
  url: string;
  cover_image: string | null;
  social_image: string | null;
  published_at: string;
  readable_publish_date: string;
  reading_time_minutes: number | null;
  tag_list: string[];
  public_reactions_count: number;
  comments_count: number;
  page_views_count?: number;
}

export interface GithubUser {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  /** ISO date the account was created. */
  created_at: string | null;
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  clone_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  watchers: number;
  forks: number;
  stargazers_count: number;
  open_issues_count: number;
  fork: boolean;
  archived: boolean;
  created_at: string;
  pushed_at: string;
}

/** Optional per-page SEO overrides returned from getStaticProps as `seo`. */
export interface PageSeo {
  title?: string;
  description?: string;
  image?: string;
  noindex?: boolean;
}
