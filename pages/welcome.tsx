import FilePile from '../components/FilePile';
import { useReducedMotion } from '../components/SettingsContext';
import { useUI } from '../components/UIContext';
import { formatShortcut, useDevice } from '../components/usePlatform';

// Shown when home.jsx or the last open tab is closed (see closeTab in components/Layout.tsx).
const WelcomePage = () => {
  const device = useDevice();
  const reduced = useReducedMotion();
  const { openPalette, toggleTerminal } = useUI();

  const actions = [
    { label: 'Go to file', keys: 'Ctrl+P', run: () => openPalette('files') },
    { label: 'Show all commands', keys: 'Ctrl+Shift+P', run: () => openPalette('commands') },
    { label: 'Toggle terminal', keys: 'Ctrl+`', run: toggleTerminal },
  ];

  return (
    <FilePile>
      <div className="flex select-none flex-col items-center px-6 pt-[10vh] text-center">
        <h1 className="font-display text-4xl font-semibold text-heading md:text-6xl">Where to next?</h1>
        <p className="mt-3 text-muted">{reduced ? 'Open a file to keep exploring.' : 'Open a file, or throw it around first.'}</p>
        <ul className="mt-8 w-64 text-[13px]">
          {actions.map(({ label, keys, run }) => (
            <li key={label}>
              <button
                type="button"
                onClick={run}
                className="flex w-full items-center justify-between rounded px-3 py-2 text-muted hover:bg-list-hover hover:text-editor-fg"
              >
                {label}
                {device && !device.mobile && <kbd className="font-mono text-xs">{formatShortcut(keys, device.platform)}</kbd>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </FilePile>
  );
};

export async function getStaticProps() {
  return { props: { seo: { title: 'Welcome', noindex: true } } };
}

export default WelcomePage;
