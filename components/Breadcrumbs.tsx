import Image from 'next/image';
import { useRouter } from 'next/router';
import { VscChevronRight } from 'react-icons/vsc';
import { findFile, settingsFile } from '../data';

const Breadcrumbs = () => {
  const router = useRouter();
  const file = findFile(router.pathname);
  if (!file) return null;

  const crumbs = ['portfolio', ...(file === settingsFile ? ['.vscode'] : [])];

  return (
    <div className="hidden h-[22px] shrink-0 items-center gap-0.5 bg-editor px-4 text-[13px] text-muted md:flex">
      {crumbs.map((c) => (
        <span key={c} className="flex items-center gap-0.5">
          {c}
          <VscChevronRight size={14} />
        </span>
      ))}
      <Image src={file.icon} alt="" height={14} width={14} />
      <span className="ml-1 text-editor-fg">{file.name}</span>
    </div>
  );
};

export default Breadcrumbs;
