import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Titlebar from './Titlebar';
import ActivityBar from './Sidebar';
import Explorer from './Explorer';
import Statusbar from './Bottombar';
import Tabsbar from './Tabsbar';
import Breadcrumbs from './Breadcrumbs';
// The terminal and command palette load on first use, keeping their code off the initial page load.
const Terminal = dynamic(() => import('./Terminal'), { ssr: false });
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false });
import PageLoader from './PageLoader';
import UIContext from './UIContext';
import type { PaletteMode, PendingCommand, UIState } from './UIContext';
import { useSettings } from './SettingsContext';
import { findFile } from '../data';

// Where you land after closing home.jsx or the last tab.
const WELCOME = '/welcome';

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;

const Layout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [palette, setPalette] = useState<PaletteMode | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>(() =>
    router.pathname === WELCOME ? [] : [...new Set(['/', router.pathname])].filter((p) => findFile(p))
  );

  const [pendingCommand, setPendingCommand] = useState<PendingCommand | null>(null);
  // Once opened, keep them mounted so the terminal keeps its history.
  const [terminalUsed, setTerminalUsed] = useState(false);
  const [paletteUsed, setPaletteUsed] = useState(false);
  useEffect(() => {
    if (terminalOpen) setTerminalUsed(true);
  }, [terminalOpen]);
  useEffect(() => {
    if (palette) setPaletteUsed(true);
  }, [palette]);
  const { settings, ready } = useSettings();

  const toggleTerminal = useCallback(() => setTerminalOpen((o) => !o), []);
  const toggleExplorer = useCallback(() => setExplorerOpen((o) => !o), []);
  const openPalette = useCallback((mode: PaletteMode = 'files') => setPalette(mode), []);
  const closePalette = useCallback(() => setPalette(null), []);
  // Lets any page type a command into the terminal (e.g. the home page "Run" button).
  const runInTerminal = useCallback((command: string) => {
    setTerminalOpen(true);
    setPendingCommand({ command, id: Date.now() });
  }, []);

  // Startup preferences from the Settings page.
  useEffect(() => {
    if (!ready) return;
    if (settings['terminal.openOnStartup']) setTerminalOpen(true);
    if (!settings['workbench.sideBar.openOnStartup']) setExplorerOpen(false);
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Collapse the explorer on small screens, and restore tabs from this browser session.
  useEffect(() => {
    if (isMobile()) setExplorerOpen(false);
    try {
      const saved = (JSON.parse(sessionStorage.getItem('openTabs') || '[]') as string[]).filter((p) => findFile(p));
      if (saved.length) setOpenTabs((tabs) => [...new Set([...saved, ...tabs])]);
    } catch {
      // ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem('openTabs', JSON.stringify(openTabs));
  }, [openTabs]);

  // Opening a page opens its tab (like clicking a file in VS Code).
  useEffect(() => {
    if (!findFile(router.pathname)) return;
    setOpenTabs((tabs) => (tabs.includes(router.pathname) ? tabs : [...tabs, router.pathname]));
    if (isMobile()) setExplorerOpen(false);
  }, [router.pathname]);

  const closeTab = useCallback(
    (path: string) => {
      const index = openTabs.indexOf(path);
      const next = openTabs.filter((t) => t !== path);
      setOpenTabs(next);
      if (path === router.pathname) {
        void router.push(path === '/' ? WELCOME : next[index] || next[index - 1] || WELCOME);
      }
    },
    [openTabs, router]
  );

  // VS Code keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === 'F1') {
        e.preventDefault();
        setPalette('commands');
      } else if (!mod) {
        return;
      } else if (e.key === '`' || e.code === 'Backquote') {
        e.preventDefault();
        toggleTerminal();
      } else if (e.key.toLowerCase() === 'b' && !e.shiftKey) {
        e.preventDefault();
        toggleExplorer();
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPalette(e.shiftKey ? 'commands' : 'files');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleTerminal, toggleExplorer]);

  const ui = useMemo<UIState>(
    () => ({
      terminalOpen,
      setTerminalOpen,
      toggleTerminal,
      explorerOpen,
      setExplorerOpen,
      toggleExplorer,
      openTabs,
      closeTab,
      palette,
      openPalette,
      closePalette,
      runInTerminal,
      pendingCommand,
    }),
    [
      terminalOpen,
      toggleTerminal,
      explorerOpen,
      toggleExplorer,
      openTabs,
      closeTab,
      palette,
      openPalette,
      closePalette,
      runInTerminal,
      pendingCommand,
    ]
  );

  return (
    <UIContext.Provider value={ui}>
      <a
        href="#editor-content"
        className="sr-only z-50 bg-accent px-3 py-2 text-accent-fg focus:not-sr-only focus:absolute focus:left-2 focus:top-2"
      >
        Skip to content
      </a>
      <div className="flex h-full flex-col print:block print:h-auto">
        <div className="print:hidden">
          <Titlebar />
        </div>
        <div className="relative flex min-h-0 flex-1 print:block">
          <div className="contents print:hidden">
            <ActivityBar />
            {explorerOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close explorer"
                  className="absolute inset-0 z-20 bg-black/40 md:hidden"
                  onClick={() => setExplorerOpen(false)}
                />
                <Explorer />
              </>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col bg-editor print:block">
            <div className="print:hidden">
              <Tabsbar />
              {settings['breadcrumbs.enabled'] && <Breadcrumbs />}
            </div>
            <div className="relative min-h-0 flex-1 print:block">
              <PageLoader />
              <main id="editor-content" className="h-full overflow-y-auto print:h-auto print:overflow-visible">
                {children}
              </main>
            </div>
            <div className="contents print:hidden">
              {(terminalOpen || terminalUsed) && <Terminal />}
            </div>
          </div>
        </div>
        {settings['workbench.statusBar.visible'] && (
          <div className="print:hidden">
            <Statusbar />
          </div>
        )}
        {(palette || paletteUsed) && <CommandPalette />}
      </div>
    </UIContext.Provider>
  );
};

export default Layout;
