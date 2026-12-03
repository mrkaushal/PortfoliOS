import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useRouter } from 'next/router';
import { VscSymbolColor, VscTerminal, VscLayoutSidebarLeft, VscCloudDownload, VscGithubAlt, VscMail, VscGoToFile, VscCheck, VscBook, VscRss } from 'react-icons/vsc';
import { useUI } from './UIContext';
import { allFiles, profile } from '../data';
import { themes, getTheme, setTheme } from '../data/themes';

interface PaletteItem {
  id: string;
  label: string;
  detail?: string;
  icon?: ReactNode;
  image?: string;
  theme?: string;
  shortcut?: string;
  /** Keep the palette open after running (used to switch modes). */
  keep?: boolean;
  run: () => void;
}

const applyPreview = (id: string) => document.documentElement.setAttribute('data-theme', id);

const CommandPalette = () => {
  const router = useRouter();
  const { palette, openPalette, closePalette, toggleTerminal, toggleExplorer } = useUI();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const originalTheme = useRef<string | null>(null);

  const mode = palette === 'files' && query.startsWith('>') ? 'commands' : palette;
  const search = (mode === 'commands' ? query.replace(/^>/, '') : query).trim().toLowerCase();

  // Reset whenever the palette opens or changes mode.
  useEffect(() => {
    if (!palette) return;
    setQuery(palette === 'commands' ? '>' : '');
    setIndex(0);
    if (palette === 'themes') {
      originalTheme.current = getTheme();
      setIndex(Math.max(0, themes.findIndex((t) => t.id === originalTheme.current)));
    }
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [palette]);

  const items = useMemo<PaletteItem[]>(() => {
    if (!mode) return [];
    if (mode === 'themes') {
      return themes
        .filter((t) => t.name.toLowerCase().includes(search))
        .map((t) => ({
          id: t.id,
          label: t.name,
          detail: t.type === 'light' ? 'light theme' : 'dark theme',
          icon: <VscSymbolColor />,
          theme: t.id,
          run: () => setTheme(t.id),
        }));
    }
    if (mode === 'commands') {
      const commands = [
        { label: 'Preferences: Color Theme', icon: <VscSymbolColor />, keep: true, run: () => openPalette('themes') },
        { label: 'View: Toggle Terminal', shortcut: 'Ctrl+`', icon: <VscTerminal />, run: toggleTerminal },
        { label: 'View: Toggle Primary Side Bar', shortcut: 'Ctrl+B', icon: <VscLayoutSidebarLeft />, run: toggleExplorer },
        { label: 'Go to File…', shortcut: 'Ctrl+P', icon: <VscGoToFile />, keep: true, run: () => openPalette('files') },
        { label: 'Resume: Download PDF', icon: <VscCloudDownload />, run: () => window.open(profile.resume.download, '_blank', 'noopener') },
        { label: 'Articles: Latest Posts', icon: <VscBook />, run: () => router.push('/articles') },
        ...(profile.blogFeed
          ? [{ label: 'Blog: Open Website', icon: <VscRss />, run: () => window.open(new URL(profile.blogFeed).origin, '_blank', 'noopener') }]
          : []),
        { label: 'GitHub: Open Profile', icon: <VscGithubAlt />, run: () => window.open(`https://github.com/${profile.github}`, '_blank', 'noopener') },
        { label: 'Contact: Send a Message', icon: <VscMail />, run: () => router.push('/contact') },
      ];
      return commands
        .filter((c) => c.label.toLowerCase().includes(search))
        .map((c) => ({ ...c, id: c.label }));
    }
    return allFiles
      .filter((f) => f.name.toLowerCase().includes(search))
      .map((f) => ({
        id: f.path,
        label: f.name,
        detail: f.path === '/settings' ? 'portfolio/.vscode' : 'portfolio',
        image: f.icon,
        run: () => router.push(f.path),
      }));
  }, [mode, search, router, openPalette, toggleTerminal, toggleExplorer]);

  // Live preview while browsing themes.
  useEffect(() => {
    const theme = mode === 'themes' ? items[index]?.theme : undefined;
    if (theme) applyPreview(theme);
  }, [mode, index, items]);

  useEffect(() => {
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!palette) return null;

  const dismiss = () => {
    if (palette === 'themes' && originalTheme.current) applyPreview(originalTheme.current);
    closePalette();
  };

  const runItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    if (!item.keep) closePalette();
    item.run();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      dismiss();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runItem(items[index]);
    }
  };

  const placeholder =
    mode === 'themes'
      ? 'Select Color Theme (Up/Down Keys to Preview)'
      : mode === 'commands'
      ? 'Type the name of a command to run.'
      : 'Search files by name (type > for commands)';

  const current = palette === 'themes' ? originalTheme.current : null;

  return (
    <div className="fixed inset-0 z-50" onMouseDown={dismiss} role="presentation">
      <div
        role="dialog"
        aria-label="Command palette"
        className="mx-auto mt-10 w-[min(600px,calc(100vw-1rem))] overflow-hidden rounded-lg border border-widget-border bg-widget p-1.5 text-[13px] text-editor-fg shadow-widget"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          className="vs-input mb-1 font-ui"
          spellCheck={false}
          autoComplete="off"
        />
        <ul ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto">
          {items.length === 0 && <li className="px-2 py-1.5 text-muted">No matching results</li>}
          {items.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === index}>
              <button
                type="button"
                onMouseMove={() => setIndex(i)}
                onClick={() => runItem(item)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left ${
                  i === index ? 'bg-list-active text-list-active-fg' : ''
                }`}
              >
                {item.image ? (
                  <Image src={item.image} alt="" width={16} height={16} />
                ) : (
                  <span className="opacity-80">{item.icon}</span>
                )}
                <span className="truncate">{item.label}</span>
                {item.detail && <span className="truncate text-xs text-muted">{item.detail}</span>}
                <span className="ml-auto flex items-center gap-2 text-xs text-muted">
                  {item.theme && item.theme === current && <VscCheck />}
                  {item.shortcut}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CommandPalette;
