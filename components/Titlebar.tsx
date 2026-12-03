import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/router';
import {
  VscSearch,
  VscArrowLeft,
  VscArrowRight,
  VscLayoutSidebarLeft,
  VscLayoutSidebarLeftOff,
  VscLayoutPanel,
  VscLayoutPanelOff,
  VscChromeMinimize,
  VscChromeMaximize,
  VscChromeRestore,
  VscChromeClose,
} from 'react-icons/vsc';
import { useUI } from './UIContext';
import { useDevice, formatShortcut } from './usePlatform';
import { files, profile } from '../data';

type MenuItem = { separator: true } | { separator?: false; label: string; shortcut?: string; action: () => void };

interface IconButtonProps {
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}

const IconButton = ({ label, onClick, children, className = '' }: IconButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={`flex h-[26px] w-[26px] items-center justify-center rounded hover:bg-list-hover ${className}`}
  >
    {children}
  </button>
);

const Titlebar = () => {
  const router = useRouter();
  const {
    toggleTerminal,
    setTerminalOpen,
    explorerOpen,
    toggleExplorer,
    terminalOpen,
    openPalette,
  } = useUI();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const device = useDevice();
  const platform = device?.platform ?? null;
  // Phones and tablets get no window controls — there is no window to close or resize.
  const showControls = Boolean(device && !device.mobile);
  const key = (shortcut: string) => formatShortcut(shortcut, platform);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenMenu(null);
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, []);

  const onClose = () => {
    window.opener = null;
    window.open('', '_self');
    window.close();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };

  const go = (path: string) => () => void router.push(path);
  const open = (url: string) => () => void window.open(url, '_blank', 'noopener');

  const menus: Record<string, MenuItem[]> = {
    File: [
      { label: 'Quick Open…', shortcut: 'Ctrl+P', action: () => openPalette('files') },
      { label: 'Download Resume', action: open(profile.resume.download) },
      { separator: true },
      { label: 'Preferences: Color Theme', action: () => openPalette('themes') },
      { label: 'Settings', action: go('/settings') },
      { separator: true },
      { label: 'Close Window', action: onClose },
    ],
    Edit: [
      { label: 'Find in Portfolio…', shortcut: 'Ctrl+P', action: () => openPalette('files') },
    ],
    Selection: [],
    View: [
      { label: 'Command Palette…', shortcut: 'Ctrl+Shift+P', action: () => openPalette('commands') },
      { separator: true },
      { label: 'Explorer', shortcut: 'Ctrl+B', action: toggleExplorer },
      { label: 'Terminal', shortcut: 'Ctrl+`', action: toggleTerminal },
      { label: 'Full Screen', shortcut: 'F11', action: toggleFullscreen },
    ],
    Go: files.map((f) => ({ label: f.name, action: go(f.path) })),
    Run: [
      { label: 'Run Projects', action: go('/projects') },
      { label: 'Open GitHub', action: go('/github') },
    ],
    Terminal: [
      { label: 'New Terminal', shortcut: 'Ctrl+`', action: () => setTerminalOpen(true) },
      { label: 'Toggle Terminal', action: toggleTerminal },
    ],
    Help: [
      { label: 'Show All Commands', shortcut: 'Ctrl+Shift+P', action: () => openPalette('commands') },
      { label: 'Terminal Commands', action: () => setTerminalOpen(true) },
      { separator: true },
      { label: 'View Source on GitHub', action: open(`https://github.com/${profile.github}/Portfolio`) },
      { label: 'Contact Me', action: go('/contact') },
    ],
  };

  return (
    <header
      className="relative z-40 flex h-[35px] shrink-0 items-center border-b border-line bg-titlebar text-[13px] text-titlebar-fg"
      data-platform={platform ?? undefined}
      data-mobile={device?.mobile ? '' : undefined}
    >
      {showControls && platform === 'mac' ? (
        <MacControls fullscreen={fullscreen} onMaximize={toggleFullscreen} onClose={onClose} />
      ) : (
        // VS Code on macOS shows no app icon in the title bar; Windows/Linux do.
        <div className="flex items-center px-2.5">
          <Image src="/vscode_icon.svg" alt="VS Code" height={16} width={16} />
        </div>
      )}

      <nav ref={menuRef} className="hidden items-center lg:flex" aria-label="Menu bar">
        {Object.entries(menus).map(([name, items]) => (
          <div key={name} className="relative">
            <button
              type="button"
              className={`rounded px-2 py-0.5 hover:bg-list-hover ${
                openMenu === name ? 'bg-list-hover' : ''
              }`}
              aria-haspopup={items.length ? 'menu' : undefined}
              aria-expanded={openMenu === name}
              onClick={() => items.length && setOpenMenu(openMenu === name ? null : name)}
              onMouseEnter={() => openMenu && items.length && setOpenMenu(name)}
            >
              {name}
            </button>
            {openMenu === name && (
              <ul
                role="menu"
                className="absolute left-0 top-[calc(100%+4px)] min-w-[240px] rounded-md border border-widget-border bg-widget py-1 text-editor-fg shadow-widget"
              >
                {items.map((item, i) =>
                  item.separator ? (
                    <li key={`sep-${i}`} className="mx-2 my-1 h-px bg-widget-border" />
                  ) : (
                    <li key={item.label} role="none" className="px-1">
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center justify-between gap-8 whitespace-nowrap rounded px-6 py-1 text-left hover:bg-accent hover:text-accent-fg"
                        onClick={() => {
                          setOpenMenu(null);
                          item.action();
                        }}
                      >
                        <span>{item.label}</span>
                        {item.shortcut && <span className="opacity-70">{key(item.shortcut)}</span>}
                      </button>
                    </li>
                  )
                )}
              </ul>
            )}
          </div>
        ))}
      </nav>

      {/* Command center */}
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1 px-2">
        <IconButton label="Go Back" onClick={() => router.back()} className="hidden sm:flex">
          <VscArrowLeft size={16} />
        </IconButton>
        <IconButton label="Go Forward" onClick={() => window.history.forward()} className="hidden sm:flex">
          <VscArrowRight size={16} />
        </IconButton>
        <button
          type="button"
          onClick={() => openPalette('files')}
          className="flex h-[24px] w-full max-w-[420px] items-center justify-center gap-2 truncate rounded-md border border-input-border bg-input px-3 text-xs text-muted hover:border-accent hover:text-editor-fg"
        >
          <VscSearch size={14} className="shrink-0" />
          <span className="truncate">{profile.name} — PortfoliOS</span>
        </button>
      </div>

      <div className="flex items-center">
        <div className="hidden items-center gap-0.5 pr-2 md:flex">
          <IconButton label={`Toggle Primary Side Bar (${key('Ctrl+B')})`} onClick={toggleExplorer}>
            {explorerOpen ? <VscLayoutSidebarLeft size={16} /> : <VscLayoutSidebarLeftOff size={16} />}
          </IconButton>
          <IconButton label={`Toggle Panel (${key('Ctrl+`')})`} onClick={toggleTerminal}>
            {terminalOpen ? <VscLayoutPanel size={16} /> : <VscLayoutPanelOff size={16} />}
          </IconButton>
        </div>
        {showControls && platform !== 'mac' && (
          <WindowsControls fullscreen={fullscreen} onMaximize={toggleFullscreen} onClose={onClose} />
        )}
      </div>
    </header>
  );
};

interface ControlsProps {
  fullscreen: boolean;
  onMaximize: () => void;
  onClose: () => void;
}

// Minimize opens a new tab (a browser page can't minimise its own window).
const MINIMIZE_URL = 'https://google.com';

/* Windows / Linux: square caption buttons on the right; close turns red on hover. */
const WindowsControls = ({ fullscreen, onMaximize, onClose }: ControlsProps) => (
  <div className="flex items-center">
    <a
      href={MINIMIZE_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Minimize"
      title="Minimize"
      className="flex h-[35px] w-[46px] items-center justify-center hover:bg-list-hover"
    >
      <VscChromeMinimize size={16} />
    </a>
    <button
      type="button"
      aria-label={fullscreen ? 'Restore' : 'Maximize'}
      title={fullscreen ? 'Restore' : 'Maximize'}
      onClick={onMaximize}
      className="flex h-[35px] w-[46px] items-center justify-center hover:bg-list-hover"
    >
      {fullscreen ? <VscChromeRestore size={16} /> : <VscChromeMaximize size={16} />}
    </button>
    <button
      type="button"
      aria-label="Close"
      title="Close"
      onClick={onClose}
      className="flex h-[35px] w-[46px] items-center justify-center hover:bg-[#e81123] hover:text-white"
    >
      <VscChromeClose size={16} />
    </button>
  </div>
);

/* macOS / iOS: "traffic light" buttons on the left — close, minimise, full screen.
   The glyphs appear when hovering the group, like on a real Mac. */
const MacControls = ({ fullscreen, onMaximize, onClose }: ControlsProps) => {
  const light =
    'flex h-3 w-3 items-center justify-center rounded-full border text-[9px] font-bold leading-none text-black/60';
  const glyph = 'opacity-0 transition-opacity group-hover:opacity-100';
  return (
    <div className="group flex items-center gap-2 pl-3 pr-2">
      <button
        type="button"
        aria-label="Close"
        title="Close"
        onClick={onClose}
        className={`${light} border-[#e0443e] bg-[#ff5f57]`}
      >
        <span className={glyph} aria-hidden="true">✕</span>
      </button>
      <a
        href={MINIMIZE_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Minimize"
        title="Minimize"
        className={`${light} border-[#dea123] bg-[#febc2e]`}
      >
        <span className={`${glyph} -mt-px`} aria-hidden="true">−</span>
      </a>
      <button
        type="button"
        aria-label={fullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
        title={fullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
        onClick={onMaximize}
        className={`${light} border-[#1aab29] bg-[#28c840]`}
      >
        <svg viewBox="0 0 10 10" className={`h-[7px] w-[7px] ${glyph}`} aria-hidden="true">
          {fullscreen ? (
            <path d="M4.5 0.5v4h-4zM5.5 9.5v-4h4z" fill="currentColor" />
          ) : (
            <path d="M0.5 9.5v-5l5 5zM9.5 0.5v5l-5-5z" fill="currentColor" />
          )}
        </svg>
      </button>
    </div>
  );
};

export default Titlebar;
