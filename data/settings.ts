/**
 * EDITOR SETTINGS
 * ---------------
 * Settings visitors can change on /settings (saved in their browser).
 * Change `default` to alter the out-of-the-box experience.
 */
import type { SettingDefinition, Settings } from '../types/content';
export const MONO_FONTS: Record<string, string> = {
  'JetBrains Mono': "var(--ff-jetbrains, 'JetBrains Mono'), Consolas, monospace",
  'Fira Code': "var(--ff-fira, 'Fira Code'), Consolas, monospace",
  'Source Code Pro': "var(--ff-source-code, 'Source Code Pro'), Consolas, monospace",
  Consolas: "Consolas, 'Courier New', monospace",
};

export const settingsSchema: SettingDefinition[] = [
  {
    id: 'editor.fontFamily',
    category: 'Editor',
    title: 'Font Family',
    description: 'Controls the monospace font used for code, the terminal and headings in code style.',
    type: 'select',
    options: Object.keys(MONO_FONTS),
    default: 'JetBrains Mono',
  },
  {
    id: 'editor.zoom',
    category: 'Editor',
    title: 'Zoom',
    description: 'Scales the content of the editor area.',
    type: 'select',
    options: ['80%', '90%', '100%', '110%', '125%'],
    default: '100%',
  },
  {
    id: 'editor.cursorBlinking',
    category: 'Editor',
    title: 'Cursor Blinking',
    description: 'Controls the cursor animation style.',
    type: 'select',
    options: ['blink', 'solid'],
    default: 'blink',
  },
  {
    id: 'workbench.reduceMotion',
    category: 'Workbench',
    title: 'Reduce Motion',
    description: 'Turns off typing effects, counters and other animations.',
    type: 'boolean',
    default: false,
  },
  {
    id: 'workbench.startupScreen',
    category: 'Workbench',
    title: 'Startup Screen',
    description: 'Play the PortfoliOS boot screen on your first visit in a session.',
    type: 'boolean',
    default: true,
  },
  {
    id: 'breadcrumbs.enabled',
    category: 'Workbench',
    title: 'Breadcrumbs',
    description: 'Show the breadcrumb path above the editor.',
    type: 'boolean',
    default: true,
  },
  {
    id: 'workbench.statusBar.visible',
    category: 'Workbench',
    title: 'Status Bar',
    description: 'Show the status bar at the bottom of the window.',
    type: 'boolean',
    default: true,
  },
  {
    id: 'workbench.sideBar.openOnStartup',
    category: 'Workbench',
    title: 'Explorer Opens on Startup',
    description: 'Show the explorer when the site loads (desktop only).',
    type: 'boolean',
    default: true,
  },
  {
    id: 'terminal.openOnStartup',
    category: 'Terminal',
    title: 'Open on Startup',
    description: 'Open the integrated terminal when the site loads.',
    type: 'boolean',
    default: false,
  },
];

export const defaultSettings: Settings = Object.fromEntries(settingsSchema.map((s) => [s.id, s.default]));

export const loadSettings = (): Settings => {
  if (typeof window === 'undefined') return defaultSettings;
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem('settings') || '{}') };
  } catch {
    return defaultSettings;
  }
};

// Applies settings that affect styling. Also inlined in _document so it runs before paint.
export function applySettings(s: Settings): void {
  const root = document.documentElement;
  const fonts: Record<string, string> = {
    'JetBrains Mono': "var(--ff-jetbrains, 'JetBrains Mono'), Consolas, monospace",
    'Fira Code': "var(--ff-fira, 'Fira Code'), Consolas, monospace",
    'Source Code Pro': "var(--ff-source-code, 'Source Code Pro'), Consolas, monospace",
    Consolas: "Consolas, 'Courier New', monospace",
  };
  root.style.setProperty('--font-mono', fonts[String(s['editor.fontFamily'])] || fonts['JetBrains Mono']);
  root.style.setProperty('--editor-zoom', String(parseInt(String(s['editor.zoom'] || '100'), 10) / 100));
  root.toggleAttribute('data-reduce-motion', Boolean(s['workbench.reduceMotion']));
  root.toggleAttribute('data-cursor-solid', s['editor.cursorBlinking'] === 'solid');
}

export const settingsInitScript = `(function(){try{var d=${JSON.stringify(
  defaultSettings
)};var s=Object.assign({},d,JSON.parse(localStorage.getItem('settings')||'{}'));(${applySettings.toString()})(s);}catch(e){}document.documentElement.classList.add('js');})();`;
