import Tab from './Tab';
import { useUI } from './UIContext';
import { findFile } from '../data';

const Tabsbar = () => {
  const { openTabs } = useUI();

  return (
    <nav
      aria-label="Open editors"
      className="flex h-[35px] shrink-0 overflow-x-auto overflow-y-hidden bg-tabs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {openTabs.map((path) => {
        const file = findFile(path);
        return file && <Tab key={path} icon={file.icon} filename={file.name} path={path} />;
      })}
      <div className="flex-1 border-b border-tab-border" />
    </nav>
  );
};

export default Tabsbar;
