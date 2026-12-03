import { createContext, useContext } from 'react';

export type PaletteMode = 'files' | 'commands' | 'themes';

export interface PendingCommand {
  command: string;
  id: number;
}

export interface UIState {
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  toggleTerminal: () => void;
  explorerOpen: boolean;
  setExplorerOpen: (open: boolean) => void;
  toggleExplorer: () => void;
  openTabs: string[];
  closeTab: (path: string) => void;
  palette: PaletteMode | null;
  openPalette: (mode?: PaletteMode) => void;
  closePalette: () => void;
  /** Opens the terminal and runs a command in it. */
  runInTerminal: (command: string) => void;
  pendingCommand: PendingCommand | null;
}

const noop = () => {};

// Shared workbench state: panels, open editor tabs, the command palette and the terminal.
const UIContext = createContext<UIState>({
  terminalOpen: false,
  setTerminalOpen: noop,
  toggleTerminal: noop,
  explorerOpen: true,
  setExplorerOpen: noop,
  toggleExplorer: noop,
  openTabs: [],
  closeTab: noop,
  palette: null,
  openPalette: noop,
  closePalette: noop,
  runInTerminal: noop,
  pendingCommand: null,
});

export const useUI = (): UIState => useContext(UIContext);

export default UIContext;
