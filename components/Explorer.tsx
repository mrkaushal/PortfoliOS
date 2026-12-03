import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type { FileEntry } from '../types/content';
import { useRouter } from 'next/router';
import { VscChevronRight, VscClose, VscEllipsis, VscCollapseAll } from 'react-icons/vsc';
import { useUI } from './UIContext';
import { files, settingsFile, findFile } from '../data';

interface SectionProps {
  title: string;
  open: boolean;
  onToggle: () => void;
  actions?: ReactNode;
  children: ReactNode;
}

const Section = ({ title, open, onToggle, actions, children }: SectionProps) => (
  <div className="border-t border-line first:border-t-0">
    <div className="group flex h-[22px] items-center pr-2">
      <button
        type="button"
        onClick={onToggle}
        className="flex flex-1 items-center text-[11px] font-bold uppercase tracking-wide"
        aria-expanded={open}
      >
        <VscChevronRight className={`mx-0.5 transition-transform ${open ? 'rotate-90' : ''}`} />
        {title}
      </button>
      {actions && <div className="hidden gap-1 group-hover:flex">{actions}</div>}
    </div>
    {open && <div className="pb-1">{children}</div>}
  </div>
);

interface FileRowProps {
  file: FileEntry;
  depth?: number;
  active: boolean;
  onClose?: (path: string) => void;
}

const FileRow = ({ file, depth = 1, active, onClose }: FileRowProps) => (
  <div
    className={`group flex h-[22px] items-center text-[13px] ${
      active ? 'bg-list-active text-list-active-fg' : 'hover:bg-list-hover'
    }`}
    style={{ paddingLeft: depth * 12 + 4 }}
  >
    {onClose && (
      <button
        type="button"
        aria-label={`Close ${file.name}`}
        onClick={() => onClose(file.path)}
        className={`mr-1 rounded p-0.5 hover:bg-list-hover ${active ? '' : 'invisible group-hover:visible'}`}
      >
        <VscClose size={14} />
      </button>
    )}
    <Link href={file.path}>
      <a className="flex flex-1 items-center gap-1.5 truncate">
        <Image src={file.icon} alt="" height={16} width={16} />
        <span className="truncate">{file.name}</span>
      </a>
    </Link>
  </div>
);

const FolderRow = ({ name, open, onToggle, depth = 1 }: { name: string; open: boolean; onToggle: () => void; depth?: number }) => (
  <button
    type="button"
    onClick={onToggle}
    className="flex h-[22px] w-full items-center gap-0.5 text-[13px] hover:bg-list-hover"
    style={{ paddingLeft: depth * 12 - 8 }}
    aria-expanded={open}
  >
    <VscChevronRight className={`transition-transform ${open ? 'rotate-90' : ''}`} />
    {name}
  </button>
);

const Explorer = () => {
  const router = useRouter();
  const { openTabs, closeTab } = useUI();
  const [sections, setSections] = useState({ editors: true, portfolio: true, vscode: true });
  type SectionKey = 'editors' | 'portfolio' | 'vscode';
  const toggle = (key: SectionKey) => setSections((s) => ({ ...s, [key]: !s[key] }));

  return (
    <aside
      aria-label="Explorer"
      className="absolute inset-y-0 left-12 z-30 flex w-64 shrink-0 flex-col border-r border-line bg-sidebar text-sidebar-fg shadow-widget md:static md:w-60 md:shadow-none lg:w-64"
    >
      <div className="flex h-[35px] shrink-0 items-center justify-between pl-5 pr-2 text-[11px] uppercase tracking-wide">
        <span>Explorer</span>
        <VscEllipsis size={16} className="opacity-80" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Section title="Open Editors" open={sections.editors} onToggle={() => toggle('editors')}>
          {openTabs.length === 0 && <p className="px-5 py-1 text-xs text-muted">No open editors</p>}
          {openTabs.map((path) => {
            const file = findFile(path);
            return (
              file && (
                <FileRow
                  key={path}
                  file={file}
                  depth={0.5}
                  active={router.pathname === path}
                  onClose={closeTab}
                />
              )
            );
          })}
        </Section>
        <Section
          title="Portfolio"
          open={sections.portfolio}
          onToggle={() => toggle('portfolio')}
          actions={
            <button
              type="button"
              aria-label="Collapse folders"
              title="Collapse Folders in Explorer"
              onClick={() => setSections((s) => ({ ...s, vscode: false }))}
            >
              <VscCollapseAll size={16} />
            </button>
          }
        >
          <FolderRow name=".vscode" open={sections.vscode} onToggle={() => toggle('vscode')} />
          {sections.vscode && (
            <FileRow
              file={settingsFile}
              depth={2}
              active={router.pathname === settingsFile.path}
            />
          )}
          {files.map((file) => (
            <FileRow key={file.path} file={file} active={router.pathname === file.path} />
          ))}
        </Section>
      </div>
    </aside>
  );
};

export default Explorer;
