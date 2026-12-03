import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { VscClose } from 'react-icons/vsc';
import { useUI } from './UIContext';

const Tab = ({ icon, filename, path }: { icon: string; filename: string; path: string }) => {
  const router = useRouter();
  const { closeTab } = useUI();
  const active = router.pathname === path;

  return (
    <div
      className={`group relative flex shrink-0 items-center border-r border-tab-border text-[13px] ${
        active
          ? 'bg-tab-active text-tab-active-fg'
          : 'border-b bg-tab text-tab-fg hover:text-tab-active-fg'
      }`}
    >
      {active && <span className="absolute inset-x-0 top-0 h-px bg-accent" />}
      <Link href={path}>
        <a
          className="flex h-full items-center gap-1.5 pl-3 pr-1"
          aria-current={active ? 'page' : undefined}
          onMouseDown={(e) => {
            // Middle-click closes the tab, as in VS Code.
            if (e.button === 1) {
              e.preventDefault();
              closeTab(path);
            }
          }}
        >
          <Image src={icon} alt="" height={16} width={16} />
          <span>{filename}</span>
        </a>
      </Link>
      <button
        type="button"
        aria-label={`Close ${filename}`}
        title="Close"
        onClick={() => closeTab(path)}
        className={`mr-1.5 rounded p-0.5 hover:bg-list-hover ${
          active ? 'visible' : 'invisible group-hover:visible'
        }`}
      >
        <VscClose size={14} />
      </button>
    </div>
  );
};

export default Tab;
