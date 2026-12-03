import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { defaultSettings, loadSettings, applySettings } from '../data/settings';
import type { SettingValue, Settings } from '../types/content';

interface SettingsState {
  settings: Settings;
  ready: boolean;
  updateSetting: (id: string, value: SettingValue) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsState>({
  settings: defaultSettings,
  ready: false,
  updateSetting: () => {},
  resetSettings: () => {},
});

export const useSettings = (): SettingsState => useContext(SettingsContext);

// True when animations should be skipped (user setting or OS preference).
export const useReducedMotion = (): boolean => {
  const { settings } = useSettings();
  const [osReduced, setOsReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setOsReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return osReduced || Boolean(settings['workbench.reduceMotion']);
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  // Start from defaults so server and client render the same markup, then load saved values.
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applySettings(settings);
    const changed = Object.fromEntries(
      Object.entries(settings).filter(([k, v]) => defaultSettings[k] !== v)
    );
    localStorage.setItem('settings', JSON.stringify(changed));
  }, [settings, ready]);

  const updateSetting = useCallback(
    (id: string, value: SettingValue) => setSettings((s) => ({ ...s, [id]: value })),
    []
  );
  const resetSettings = useCallback(() => setSettings(defaultSettings), []);

  const value = useMemo(
    () => ({ settings, ready, updateSetting, resetSettings }),
    [settings, ready, updateSetting, resetSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export default SettingsContext;
