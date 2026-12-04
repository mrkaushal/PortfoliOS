import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/router';
import {
  VscRemote,
  VscSourceControl,
  VscSync,
  VscError,
  VscWarning,
  VscTerminal,
  VscCheckAll,
  VscBell,
  VscSymbolColor,
} from 'react-icons/vsc';
import { useUI } from './UIContext';
import { profile } from '../data';
import { themes, getTheme } from '../data/themes';

const LANGUAGES: Record<string, string> = {
  '/': 'JavaScript JSX',
  '/about': 'HTML',
  '/resume': 'PDF',
  '/contact': 'CSS',
  '/projects': 'JavaScript',
  '/articles': 'XML',
  '/github': 'Ignore',
  '/changelog': 'Markdown',
  '/settings': 'JSON with Comments',
};

interface ItemProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  title: string;
  className?: string;
}

const Item = ({ children, onClick, href, title, className = '' }: ItemProps) => {
  const cls = `flex h-full items-center gap-1 px-1.5 hover:bg-status-hover ${className}`;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={cls} title={title}>
        {children}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls} title={title}>
        {children}
      </button>
    );
  }
  return (
    <span className={cls} title={title}>
      {children}
    </span>
  );
};

// The VS Code status bar.
const Statusbar = () => {
  const router = useRouter();
  const { toggleTerminal, terminalOpen, openPalette } = useUI();
  const [themeId, setThemeId] = useState<string | null>(null);

  useEffect(() => {
    setThemeId(getTheme());
    const onTheme = (e: CustomEvent<string>) => setThemeId(e.detail);
    window.addEventListener('themechange', onTheme);
    return () => window.removeEventListener('themechange', onTheme);
  }, []);

  const themeName = themes.find((t) => t.id === themeId)?.name;

  return (
    <footer className="flex h-[22px] shrink-0 items-center justify-between border-t border-line bg-status text-xs text-status-fg">
      <div className="flex h-full items-center">
        <Item
          onClick={() => openPalette('commands')}
          title="Open a Remote Window"
          className="bg-accent px-2.5 text-accent-fg hover:bg-accent hover:brightness-110"
        >
          <VscRemote size={14} />
        </Item>
        <Item href={`https://github.com/${profile.github}`} title="Source Control: main">
          <VscSourceControl size={14} />
          main
        </Item>
        <Item title="Synchronize Changes" className="hidden sm:flex">
          <VscSync size={14} />
        </Item>
        <Item onClick={toggleTerminal} title="No Problems">
          <VscError size={14} /> 0 <VscWarning size={14} className="ml-1" /> 0
        </Item>
      </div>
      <div className="flex h-full items-center">
        <Item title="Language Mode" className="hidden md:flex">
          {LANGUAGES[router.pathname] || 'Plain Text'}
        </Item>
        <Item title="Encoding" className="hidden md:flex">
          UTF-8
        </Item>
        {themeName && (
          <Item onClick={() => openPalette('themes')} title="Change Color Theme" className="hidden sm:flex">
            <VscSymbolColor size={14} />
            {themeName}
          </Item>
        )}
        <Item onClick={toggleTerminal} title="Toggle Terminal (Ctrl+`)" className={terminalOpen ? 'bg-status-hover' : ''}>
          <VscTerminal size={14} />
          <span className="hidden sm:inline">Terminal</span>
        </Item>
        <Item title="Prettier" className="hidden md:flex">
          <VscCheckAll size={14} />
          Prettier
        </Item>
        <Item title="No Notifications">
          <VscBell size={14} />
        </Item>
      </div>
    </footer>
  );
};

export default Statusbar;
