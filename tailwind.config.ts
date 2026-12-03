import type { Config } from 'tailwindcss';

// Every workbench colour is a CSS variable set per theme in styles/themes.css,
// so one set of Tailwind classes works for all themes.
const v = (name: string): string => `var(--${name})`;

const config: Config = {
  content: ['./pages/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './data/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: { DEFAULT: v('accent'), fg: v('accent-fg') },
        titlebar: { DEFAULT: v('titlebar-bg'), fg: v('titlebar-fg') },
        activity: {
          DEFAULT: v('activity-bg'),
          fg: v('activity-fg'),
          inactive: v('activity-inactive'),
          indicator: v('activity-indicator'),
          badge: v('activity-badge'),
        },
        sidebar: { DEFAULT: v('sidebar-bg'), fg: v('sidebar-fg') },
        list: { hover: v('list-hover'), active: v('list-active'), 'active-fg': v('list-active-fg') },
        editor: { DEFAULT: v('editor-bg'), fg: v('editor-fg') },
        tabs: { DEFAULT: v('tabs-bg') },
        tab: {
          DEFAULT: v('tab-bg'),
          fg: v('tab-fg'),
          active: v('tab-active-bg'),
          'active-fg': v('tab-active-fg'),
          border: v('tab-border'),
        },
        status: { DEFAULT: v('status-bg'), fg: v('status-fg'), hover: v('status-hover') },
        panel: { DEFAULT: v('panel-bg') },
        widget: { DEFAULT: v('widget-bg'), border: v('widget-border') },
        input: { DEFAULT: v('input-bg'), border: v('input-border') },
        button: { DEFAULT: v('button-bg'), fg: v('button-fg'), hover: v('button-hover') },
        line: v('border'),
        muted: v('muted'),
        heading: v('heading'),
        link: v('link'),
        syn: {
          keyword: v('syn-keyword'),
          string: v('syn-string'),
          fn: v('syn-function'),
          prop: v('syn-property'),
          comment: v('syn-comment'),
          number: v('syn-number'),
          tag: v('syn-tag'),
          punct: v('syn-punct'),
        },
        term: {
          green: v('term-green'),
          blue: v('term-blue'),
          red: v('term-red'),
          yellow: v('term-yellow'),
        },
      },
      fontFamily: {
        ui: v('font-ui'),
        mono: v('font-mono'),
        display: v('font-display'),
      },
      boxShadow: {
        widget: '0 0 8px 2px var(--shadow)',
      },
      keyframes: {
        progress: {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(400%)' },
        },
        blink: { '50%': { opacity: '0' } },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        progress: 'progress 1s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        'fade-in': 'fadeIn 0.4s ease both',
        'spin-slow': 'spin 8s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
