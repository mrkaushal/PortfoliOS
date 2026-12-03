import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  VscFiles,
  VscSearch,
  VscGithubAlt,
  VscCode,
  VscBook,
  VscFilePdf,
  VscMail,
  VscTerminal,
  VscAccount,
  VscSettingsGear,
} from 'react-icons/vsc';
import type { IconType } from 'react-icons';
import { useUI } from './UIContext';

const navItems = [
  { Icon: VscGithubAlt, path: '/github', label: 'GitHub' },
  { Icon: VscCode, path: '/projects', label: 'Projects' },
  { Icon: VscBook, path: '/articles', label: 'Articles' },
  { Icon: VscFilePdf, path: '/resume', label: 'Resume' },
  { Icon: VscMail, path: '/contact', label: 'Contact' },
];

const bottomItems = [
  { Icon: VscAccount, path: '/about', label: 'About Me' },
  { Icon: VscSettingsGear, path: '/settings', label: 'Settings — Color Theme' },
];

interface ActivityButtonProps {
  Icon: IconType;
  label: string;
  active?: boolean;
  onClick?: () => void;
  href?: string;
}

const ActivityButton = ({ Icon, label, active = false, onClick, href }: ActivityButtonProps) => {
  const className = `group relative flex h-12 w-12 items-center justify-center ${
    active ? 'text-activity-fg' : 'text-activity-inactive hover:text-activity-fg'
  }`;
  const content = (
    <>
      {active && <span className="absolute inset-y-0 left-0 w-0.5 bg-activity-indicator" />}
      <Icon size={24} />
    </>
  );

  return href ? (
    <Link href={href}>
      <a className={className} title={label} aria-label={label}>
        {content}
      </a>
    </Link>
  ) : (
    <button type="button" className={className} title={label} aria-label={label} onClick={onClick}>
      {content}
    </button>
  );
};

// The VS Code "Activity Bar" (left-most icon strip).
const ActivityBar = () => {
  const router = useRouter();
  const { explorerOpen, toggleExplorer, openPalette, terminalOpen, toggleTerminal } = useUI();

  return (
    <nav
      aria-label="Activity bar"
      className="z-30 flex w-12 shrink-0 flex-col justify-between bg-activity"
    >
      <div>
        <ActivityButton
          Icon={VscFiles}
          label="Explorer (Ctrl+B)"
          active={explorerOpen}
          onClick={toggleExplorer}
        />
        <ActivityButton Icon={VscSearch} label="Go to File (Ctrl+P)" onClick={() => openPalette('files')} />
        {navItems.map((item) => (
          <ActivityButton
            key={item.path}
            {...item}
            href={item.path}
            active={router.pathname === item.path}
          />
        ))}
        <ActivityButton
          Icon={VscTerminal}
          label="Toggle Terminal (Ctrl+`)"
          active={terminalOpen}
          onClick={toggleTerminal}
        />
      </div>
      <div>
        {bottomItems.map((item) => (
          <ActivityButton
            key={item.path}
            {...item}
            href={item.path}
            active={router.pathname === item.path}
          />
        ))}
      </div>
    </nav>
  );
};

export default ActivityBar;
