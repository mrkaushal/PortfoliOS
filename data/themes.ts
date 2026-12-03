// Theme catalogue for the Settings page, terminal `theme` command and command palette.
import type { Theme } from '../types/content';

// Colours here are only for the preview swatches; the real palettes live in styles/themes.css.

export const DEFAULT_THEME = 'dark-modern';

export const themes: Theme[] = [
  {
    id: 'dark-modern',
    name: 'Dark Modern',
    publisher: 'Microsoft',
    type: 'dark',
    description: 'The default Visual Studio Code dark theme.',
    preview: { bg: '#1f1f1f', side: '#181818', accent: '#0078d4', a: '#569cd6', b: '#ce9178', c: '#dcdcaa' },
  },
  {
    id: 'kaushal-light',
    name: 'Kaushal Light',
    publisher: 'kaushalpatel.com',
    type: 'light',
    description: 'Warm paper, navy ink and gold, matching kaushalpatel.com.',
    preview: { bg: '#f7f4ee', side: '#141a2e', accent: '#a2804f', a: '#7a5c32', b: '#3a7d55', c: '#2d4a8a' },
  },
  {
    id: 'kaushal-dark',
    name: 'Kaushal Dark',
    publisher: 'kaushalpatel.com',
    type: 'dark',
    description: 'The night edition of kaushalpatel.com: midnight navy with gold.',
    preview: { bg: '#0d1222', side: '#0a0e1b', accent: '#c9a774', a: '#c9a774', b: '#6fcf97', c: '#8fb4ff' },
  },
  {
    id: 'github-dark',
    name: 'GitHub Dark',
    publisher: 'GitHub',
    type: 'dark',
    description: 'GitHub theme for VS Code.',
    preview: { bg: '#0d1117', side: '#010409', accent: '#f78166', a: '#ff7b72', b: '#a5d6ff', c: '#d2a8ff' },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    publisher: 'Dracula Theme',
    type: 'dark',
    description: 'Official Dracula Theme. A dark theme for many editors, shells, and more.',
    preview: { bg: '#282a36', side: '#21222c', accent: '#bd93f9', a: '#ff79c6', b: '#f1fa8c', c: '#50fa7b' },
  },
  {
    id: 'one-dark',
    name: 'One Dark Pro',
    publisher: 'binaryify',
    type: 'dark',
    description: "Atom's iconic One Dark theme for Visual Studio Code.",
    preview: { bg: '#282c34', side: '#21252b', accent: '#528bff', a: '#c678dd', b: '#98c379', c: '#61afef' },
  },
  {
    id: 'monokai',
    name: 'Monokai',
    publisher: 'Microsoft',
    type: 'dark',
    description: 'The classic Monokai colour scheme.',
    preview: { bg: '#272822', side: '#1e1f1c', accent: '#a6e22e', a: '#f92672', b: '#e6db74', c: '#a6e22e' },
  },
  {
    id: 'nord',
    name: 'Nord',
    publisher: 'arcticicestudio',
    type: 'dark',
    description: 'An arctic, north-bluish clean and elegant theme.',
    preview: { bg: '#2e3440', side: '#2e3440', accent: '#88c0d0', a: '#81a1c1', b: '#a3be8c', c: '#88c0d0' },
  },
  {
    id: 'night-owl',
    name: 'Night Owl',
    publisher: 'sarah.drasner',
    type: 'dark',
    description: 'A VS Code theme for the night owls out there.',
    preview: { bg: '#011627', side: '#011627', accent: '#7e57c2', a: '#c792ea', b: '#ecc48d', c: '#82aaff' },
  },
  {
    id: 'ayu-dark',
    name: 'Ayu Dark',
    publisher: 'teabyii',
    type: 'dark',
    description: 'A simple theme with bright colors.',
    preview: { bg: '#0d1017', side: '#0b0e14', accent: '#e6b450', a: '#ff8f40', b: '#aad94c', c: '#ffb454' },
  },
];

// Old theme ids that visitors may still have saved in localStorage.
const LEGACY: Record<string, string> = { 'github-light': 'kaushal-light', 'ayu-mirage': 'ayu-dark' };

export const resolveTheme = (id: string | null | undefined): string => {
  const mapped = (id && LEGACY[id]) || id;
  return mapped && themes.some((t) => t.id === mapped) ? mapped : DEFAULT_THEME;
};

export const getTheme = (): string =>
  typeof window === 'undefined' ? DEFAULT_THEME : resolveTheme(localStorage.getItem('theme'));

export const setTheme = (id: string): void => {
  const theme = resolveTheme(id);
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
};

// Inline script for _document: applies the saved theme before first paint (no flash).
export const themeInitScript = `(function(){try{var l=${JSON.stringify(
  LEGACY
)};var ids=${JSON.stringify(themes.map((t) => t.id))};var t=localStorage.getItem('theme');t=l[t]||t;if(ids.indexOf(t)<0)t='${DEFAULT_THEME}';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;
