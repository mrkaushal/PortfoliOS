import { useEffect, useMemo, useState } from 'react';
import type { SettingDefinition, SettingValue, Theme } from '../types/content';
import { VscVerifiedFilled, VscCheck, VscSearch, VscDiscard, VscJson, VscSettings, VscSymbolColor } from 'react-icons/vsc';
import { useUI } from '../components/UIContext';
import { useSettings } from '../components/SettingsContext';
import { Segmented } from '../components/ui';
import { themes, getTheme, setTheme, DEFAULT_THEME } from '../data/themes';
import { settingsSchema, defaultSettings } from '../data/settings';

/* Tiny editor mock-up drawn with a theme's own colours. */
const ThemePreview = ({ p }: { p: Theme['preview'] }) => (
  <div className="flex aspect-[16/10] w-full overflow-hidden rounded border border-line" style={{ background: p.bg }} aria-hidden="true">
    <div className="w-[14%]" style={{ background: p.side }}>
      {[0, 1, 2].map((i) => (
        <div key={i} className="mx-auto mt-2 h-1.5 w-1.5 rounded-sm opacity-80" style={{ background: i === 0 ? p.accent : p.a }} />
      ))}
    </div>
    <div className="flex-1 space-y-1.5 p-2.5">
      {[
        [p.a, 30, p.b, 40],
        [p.c, 50, p.a, 20],
        [p.b, 20, p.c, 45],
        [p.a, 40, p.accent, 25],
        [p.c, 25, p.b, 30],
      ].map(([c1, w1, c2, w2], i) => (
        <div key={i} className="flex gap-1" style={{ paddingLeft: i % 2 ? 8 : 0 }}>
          <span className="h-1.5 rounded-full" style={{ background: c1, width: `${w1}%` }} />
          <span className="h-1.5 rounded-full" style={{ background: c2, width: `${w2}%` }} />
        </div>
      ))}
    </div>
  </div>
);

const ThemeGallery = ({ active, query }: { active: string; query: string }) => {
  const [filter, setFilter] = useState<'all' | 'dark' | 'light'>('all');
  const list = themes.filter(
    (t) => (filter === 'all' || t.type === filter) && `${t.name} ${t.publisher} color theme`.toLowerCase().includes(query)
  );
  if (!list.length) return null;

  return (
    <section id="s-theme" className="scroll-mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-heading">Color Theme</h2>
          <p className="text-[13px] text-muted">
            <span className="font-semibold text-editor-fg">Workbench: Color Theme</span> — specifies the colour theme used in the workbench.
          </p>
        </div>
        <Segmented label="Theme type" value={filter} onChange={setFilter} options={['all', 'dark', 'light']} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((t) => {
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTheme(t.id)}
              aria-pressed={isActive}
              className={`group rounded-md border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-widget ${
                isActive ? 'border-accent bg-list-hover' : 'border-line hover:border-accent'
              }`}
            >
              <ThemePreview p={t.preview} />
              <div className="mt-3 flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-heading">{t.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted">
                    <VscVerifiedFilled className="text-link" /> {t.publisher}
                  </p>
                </div>
                {isActive ? (
                  <span className="flex items-center gap-1 text-xs text-accent"><VscCheck /> Active</span>
                ) : (
                  <span className="text-xs text-link opacity-0 transition group-hover:opacity-100">Apply</span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted">{t.description}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};

interface SettingRowProps {
  setting: SettingDefinition;
  value: SettingValue;
  onChange: (value: SettingValue) => void;
}

const SettingRow = ({ setting, value, onChange }: SettingRowProps) => {
  const modified = value !== setting.default;
  const id = `setting-${setting.id}`;

  return (
    <div className={`group relative rounded px-4 py-3 hover:bg-list-hover ${modified ? 'before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:bg-accent' : ''}`}>
      <div className="flex items-center gap-2 text-[13px]">
        <label htmlFor={id} className="font-semibold text-heading">
          <span className="font-normal text-muted">{setting.category}: </span>
          {setting.title}
        </label>
        {modified && (
          <button type="button" onClick={() => onChange(setting.default)} className="flex items-center gap-1 text-xs text-link opacity-0 hover:underline group-hover:opacity-100" title="Reset to default">
            <VscDiscard /> Reset
          </button>
        )}
      </div>
      {setting.type === 'boolean' ? (
        <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-[13px]">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
          {setting.description}
        </label>
      ) : (
        <>
          <p className="mt-0.5 text-[13px]">{setting.description}</p>
          <select id={id} value={String(value)} onChange={(e) => onChange(e.target.value)} className="vs-input mt-2 w-60 py-1 font-ui">
            {(setting.options ?? []).map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </>
      )}
      <p className="mt-1 font-mono text-[11px] text-muted opacity-0 group-hover:opacity-100">{setting.id}</p>
    </div>
  );
};

const SettingsPage = () => {
  const { openPalette } = useUI();
  const { settings, updateSetting, resetSettings } = useSettings();
  const [activeTheme, setActiveTheme] = useState(DEFAULT_THEME);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'ui' | 'json'>('ui');

  useEffect(() => {
    setActiveTheme(getTheme());
    const onTheme = (e: CustomEvent<string>) => setActiveTheme(e.detail);
    window.addEventListener('themechange', onTheme);
    return () => window.removeEventListener('themechange', onTheme);
  }, []);

  const q = query.trim().toLowerCase();
  const matches = settingsSchema.filter((s) =>
    `${s.category} ${s.title} ${s.description} ${s.id}`.toLowerCase().includes(q)
  );
  const categories = [...new Set(settingsSchema.map((s) => s.category))];

  const modifiedCount = settingsSchema.filter((s) => settings[s.id] !== s.default).length + (activeTheme !== DEFAULT_THEME ? 1 : 0);

  const json = useMemo(() => {
    const changed = Object.fromEntries(Object.entries(settings).filter(([k, v]) => defaultSettings[k] !== v));
    return { 'workbench.colorTheme': themes.find((t) => t.id === activeTheme)?.name, ...changed };
  }, [settings, activeTheme]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-syn-comment">{'// .vscode/settings.json'}</p>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-heading">
            <VscSettings className="text-accent" aria-hidden="true" /> Settings
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Segmented
            label="Settings view"
            value={view}
            onChange={setView}
            options={[
              { value: 'ui', label: 'Settings', icon: <VscSettings /> },
              { value: 'json', label: 'settings.json', icon: <VscJson /> },
            ]}
          />
        </div>
      </div>

      {view === 'json' ? (
        <pre className="vs-card mt-6 overflow-x-auto p-5 font-mono text-[13px] leading-6">
          <span className="text-syn-comment">{'// Only values you changed from the defaults are saved.\n'}</span>
          <span className="text-syn-punct">{'{'}</span>
          {Object.entries(json).map(([k, v], i, arr) => (
            <div key={k} className="pl-4">
              <span className="text-syn-prop">&quot;{k}&quot;</span>
              <span className="text-syn-punct">: </span>
              {typeof v === 'boolean' ? <span className="text-syn-keyword">{String(v)}</span> : <span className="text-syn-string">&quot;{v}&quot;</span>}
              {i < arr.length - 1 && <span className="text-syn-punct">,</span>}
            </div>
          ))}
          <span className="text-syn-punct">{'}'}</span>
        </pre>
      ) : (
        <>
          <div className="relative mt-6">
            <VscSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              className="vs-input py-2 pl-9 font-ui text-sm"
              placeholder="Search settings"
              aria-label="Search settings"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted">
            <span>
              {modifiedCount} modified ·{' '}
              <button type="button" className="vs-link" onClick={() => openPalette('themes')}>
                Preview themes with Ctrl+Shift+P
              </button>
            </span>
            {modifiedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetSettings();
                  setTheme(DEFAULT_THEME);
                }}
                className="flex items-center gap-1 text-link hover:underline"
              >
                <VscDiscard /> Reset all
              </button>
            )}
          </div>

          <div className="mt-6 flex gap-8">
            {/* Table of contents */}
            <nav aria-label="Settings sections" className="sticky top-4 hidden h-fit w-44 shrink-0 text-[13px] md:block">
              <a href="#s-theme" className="flex items-center gap-1.5 rounded px-2 py-1 hover:bg-list-hover">
                <VscSymbolColor /> Color Theme
              </a>
              {categories.map((c) => (
                <a key={c} href={`#s-${c}`} className="block rounded px-2 py-1 hover:bg-list-hover">{c}</a>
              ))}
            </nav>

            <div className="min-w-0 flex-1 space-y-10">
              <ThemeGallery active={activeTheme} query={q} />
              {categories.map((c) => {
                const rows = matches.filter((s) => s.category === c);
                if (!rows.length) return null;
                return (
                  <section key={c} id={`s-${c}`} className="scroll-mt-4">
                    <h2 className="mb-2 text-lg font-semibold text-heading">{c}</h2>
                    <div className="-mx-4">
                      {rows.map((s) => (
                        <SettingRow key={s.id} setting={s} value={settings[s.id]} onChange={(v: SettingValue) => updateSetting(s.id, v)} />
                      ))}
                    </div>
                  </section>
                );
              })}
              {q && matches.length === 0 && !themes.some((t) => t.name.toLowerCase().includes(q)) && (
                <p className="text-center text-muted">No settings found for “{query}”.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export async function getStaticProps() {
  // A tool for visitors, not content: keep it out of search results.
  return { props: { seo: { noindex: true } } };
}

export default SettingsPage;
