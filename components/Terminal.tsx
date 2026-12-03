import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { useRouter } from 'next/router';
import {
  profile,
  education,
  experience,
  skills,
  socials,
  files,
  projects,
  period,
} from '../data';
import { themes, setTheme, getTheme } from '../data/themes';
import type { FeedItem } from '../types/content';

import { VscAdd, VscTrash, VscChevronUp, VscChevronDown, VscClose, VscTerminal } from 'react-icons/vsc';
import { useUI } from './UIContext';

// Tailwind classes for terminal output (colours follow the active theme).
const styles = {
  link: 'text-term-blue underline',
  accent: 'text-accent',
  muted: 'text-muted',
  error: 'text-term-red',
  cmd: 'text-term-yellow',
  prompt: 'whitespace-nowrap text-term-green',
  path: 'text-term-blue',
  key: 'inline-block min-w-[11rem] text-term-blue',
  grid: 'grid',
  row: 'flex flex-col sm:flex-row sm:gap-4 [&>span:first-child]:min-w-[7rem]',
  block: 'mb-1.5 whitespace-normal',
  para: 'mt-1.5 max-w-[90ch] whitespace-normal',
  ls: 'flex flex-wrap gap-x-6 gap-y-1',
  file: 'cursor-pointer hover:underline',
};

const MIN_HEIGHT = 120;

const pathToFile = (path: string) => files.find((f) => f.path === path);

const resolveFile = (arg: string) => {
  if (!arg) return null;
  const clean = arg.replace(/^\.?\/+/, '').replace(/^~\/?/, '').toLowerCase();
  if (clean === '' || clean === 'home' || clean === '~') return files[0];
  return (
    files.find((f) => f.name.toLowerCase() === clean) ||
    files.find((f) => f.name.split('.')[0].toLowerCase() === clean) ||
    files.find((f) => f.path.slice(1).toLowerCase() === clean) ||
    null
  );
};

const ExtLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
    {children}
  </a>
);

const COMMANDS = {
  help: 'List available commands',
  about: 'Who I am',
  whoami: 'Short intro',
  skills: 'Technologies I work with',
  experience: 'Work experience',
  education: 'Education history',
  projects: 'Things I have built',
  articles: 'Latest posts & blog articles, e.g. `articles 3` (alias: blog, posts)',
  contact: 'Ways to reach me (alias: socials)',
  resume: 'Open / download my resume',
  github: 'Open my GitHub profile',
  ls: 'List portfolio files',
  open: 'Open a file, e.g. `open about` (alias: cd)',
  pwd: 'Print current file path',
  theme: 'List or set a theme, e.g. `theme dracula`',
  neofetch: 'System info, portfolio style',
  node: 'Run a script, e.g. `node kaushal.js`',
  history: 'Show command history',
  date: 'Print the current date',
  echo: 'Print text',
  clear: 'Clear the terminal (Ctrl+L)',
  exit: 'Close the terminal',
};

const ALIASES: Record<string, string> = {
  cd: 'open',
  socials: 'contact',
  cls: 'clear',
  '?': 'help',
  blog: 'articles',
  posts: 'articles',
};

const banner = () => (
  <div>
    <div className={styles.accent}>Welcome to PortfoliOS — {profile.name}&apos;s portfolio terminal.</div>
    <div className={styles.muted}>
      Type <span className={styles.cmd}>help</span> to see available commands. Use Tab to
      autocomplete and ↑/↓ for history.
    </div>
  </div>
);

// `node kaushal.js` — the profile as a syntax-highlighted object.
const ProfileJson = () => {
  const entries: [string, string | boolean | string[]][] = [
    ['name', profile.name],
    ['roles', profile.roles],
    ['location', profile.location],
    ['email', profile.email],
    ['skills', Object.values(skills).flat().slice(0, 8)],
    ['available', Boolean(profile.status)],
  ];
  const fmt = (v: string | boolean | string[]) =>
    Array.isArray(v) ? (
      <>
        [
        {v.map((x, i) => (
          <span key={x}>
            <span className="text-syn-string">&apos;{x}&apos;</span>
            {i < v.length - 1 ? ', ' : ''}
          </span>
        ))}
        ]
      </>
    ) : typeof v === 'boolean' ? (
      <span className="text-syn-keyword">{String(v)}</span>
    ) : (
      <span className="text-syn-string">&apos;{v}&apos;</span>
    );
  return (
    <div className="whitespace-normal">
      <div>{'{'}</div>
      {entries.map(([k, v]) => (
        <div key={k} className="pl-4">
          <span className="text-syn-prop">{k}</span>: {fmt(v)},
        </div>
      ))}
      <div>{'}'}</div>
    </div>
  );
};

// `articles` — loads the newest posts and blog articles from /api/articles.
const Articles = ({ limit }: { limit: number }) => {
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/articles?limit=${limit}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data: FeedItem[]) => alive && setItems(data))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [limit]);

  if (failed) return <div className={styles.error}>articles: couldn&apos;t load the feed. Try again later.</div>;
  if (!items) return <div className={styles.muted}>Fetching latest articles…</div>;
  if (items.length === 0) return <div className={styles.muted}>No articles yet.</div>;
  return (
    <div>
      {items.map((a) => (
        <div key={a.id} className={styles.block}>
          <span className={styles.muted}>{a.displayDate} · {a.source === 'blog' ? 'blog' : 'linkedin'}</span>{' '}
          <ExtLink href={a.url}>{a.title}</ExtLink>
          {a.readingMinutes ? <span className={styles.muted}> ({a.readingMinutes} min)</span> : null}
        </div>
      ))}
      <div className={styles.muted}>
        All posts: <span className={styles.cmd}>open articles</span>
      </div>
    </div>
  );
};

// `neofetch` — a playful system-info card.
// Plain ASCII so it lines up in every monospace font.
const LOGO = [
  ' _  __ ____  ',
  '| |/ /|  _ \\ ',
  "| ' / | |_) |",
  '| . \\ |  __/ ',
  '|_|\\_\\|_|    ',
];

const Neofetch = () => {
  const theme = themes.find((t) => t.id === getTheme())?.name;
  const rows = [
    ['OS', 'PortfoliOS'],
    ['Host', profile.location],
    ['Role', profile.roles.slice(0, 2).join(', ')],
    ['Shell', 'bash (in your browser)'],
    ['Theme', theme],
    ['Projects', projects.length],
    ['Skills', Object.values(skills).flat().length],
    ['Uptime', `coding since ${Math.min(...education.map((e) => e.start))}`],
  ];
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 py-1">
      <pre className="leading-tight text-accent">{LOGO.join('\n')}</pre>
      <div className="whitespace-normal">
        <div>
          <span className="text-term-green">{profile.github}</span>@<span className="text-term-green">portfolios</span>
        </div>
        <div className="text-muted">{'-'.repeat(profile.github.length + 11)}</div>
        {rows.map(([k, v]) => (
          <div key={k}>
            <span className="font-bold text-accent">{k}</span>: {v}
          </div>
        ))}
        <div className="mt-1 flex gap-0.5">
          {['bg-term-red', 'bg-term-yellow', 'bg-term-green', 'bg-term-blue', 'bg-accent', 'bg-muted'].map((c) => (
            <span key={c} className={`h-3 w-5 ${c}`} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Terminal = () => {
  const router = useRouter();
  const { terminalOpen, setTerminalOpen, pendingCommand } = useUI();
  const [lines, setLines] = useState<{ id: number; node: ReactNode }[]>([{ id: 0, node: banner() }]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [height, setHeight] = useState(260);
  const [maximized, setMaximized] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  const current = pathToFile(router.pathname);
  const cwd = current ? (current.path === '/' ? '~' : `~${current.path}`) : `~${router.pathname}`;

  useEffect(() => {
    if (terminalOpen) inputRef.current?.focus();
  }, [terminalOpen]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  const push = (...nodes: ReactNode[]) =>
    setLines((prev) => [...prev, ...nodes.map((node) => ({ id: idRef.current++, node }))]);

  // Commands sent from elsewhere on the site (runInTerminal).
  useEffect(() => {
    if (!pendingCommand) return;
    run(pendingCommand.command);
    setHistory((h) => [...h, pendingCommand.command]);
    // run() is recreated each render; only react to new commands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCommand]);

  const run = (raw: string) => {
    const trimmed = raw.trim();
    const echoLine = (
      <div>
        <span className={styles.prompt}>
          {profile.github}@portfolios:<span className={styles.path}>{cwd}</span>$
        </span>{' '}
        {raw}
      </div>
    );

    if (!trimmed) {
      push(echoLine);
      return;
    }

    const [first, ...rest] = trimmed.split(/\s+/);
    const name = ALIASES[first.toLowerCase()] || first.toLowerCase();
    const arg = rest.join(' ');

    if (name === 'clear') {
      setLines([]);
      return;
    }

    let out: ReactNode;
    switch (name) {
      case 'help':
        out = (
          <div className={styles.grid}>
            {Object.entries(COMMANDS).map(([cmd, desc]) => (
              <div key={cmd} className={styles.row}>
                <span className={styles.cmd}>{cmd}</span>
                <span className={styles.muted}>{desc}</span>
              </div>
            ))}
          </div>
        );
        break;

      case 'whoami':
        out = (
          <div>
            <span className={styles.accent}>{profile.name}</span> — {profile.role}
          </div>
        );
        break;

      case 'about':
        out = (
          <div>
            <div className={styles.accent}>{profile.name}</div>
            <div className={styles.muted}>{profile.role}</div>
            {profile.summary.map((p) => (
              <p key={p.slice(0, 20)} className={styles.para}>
                {p}
              </p>
            ))}
          </div>
        );
        break;

      case 'skills':
        out = (
          <div>
            {Object.entries(skills).map(([group, list]) => (
              <div key={group} className={styles.row}>
                <span className={styles.key}>{group}</span>
                <span>{list.join(', ')}</span>
              </div>
            ))}
          </div>
        );
        break;

      case 'experience':
        out = (
          <div>
            {experience.map((e) => (
              <div key={e.company} className={styles.block}>
                <span className={styles.accent}>{e.role}</span> @ {e.company}{' '}
                <span className={styles.muted}>({period(e)})</span>
              </div>
            ))}
          </div>
        );
        break;

      case 'education':
        out = (
          <div>
            {education.map((e) => (
              <div key={e.school} className={styles.block}>
                <span className={styles.accent}>{e.degree}</span> — {e.school}{' '}
                <span className={styles.muted}>
                  ({period(e)}) · {e.grade}
                </span>
              </div>
            ))}
          </div>
        );
        break;

      case 'projects':
        out = (
          <div>
            {projects.map((p) => (
              <div key={p.id} className={styles.block}>
                <span className={styles.accent}>{p.name}</span>{' '}
                <span className={styles.muted}>{p.category} · {p.year} [{p.tags.join(', ')}]</span>
                <div>{p.description}</div>
                {(p.source_code || p.demo || p.case_study) && (
                  <div>
                    {(
                      [
                        [p.demo, 'demo'],
                        [p.source_code, 'source'],
                        [p.case_study, 'case study'],
                      ] as const
                    )
                      .filter(([href]) => href)
                      .map(([href, label], i) => (
                        <span key={label}>
                          {i > 0 && ' · '}
                          <ExtLink href={href}>{label}</ExtLink>
                        </span>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
        break;

      case 'articles': {
        const n = Number(arg);
        if (arg && !(Number.isInteger(n) && n >= 1 && n <= 10)) {
          out = <div className={styles.error}>articles: give a number from 1 to 10, e.g. `articles 3`.</div>;
        } else {
          out = <Articles limit={n || 5} />;
        }
        break;
      }

      case 'contact':
        out = (
          <div>
            {socials.map((s) => (
              <div key={s.social} className={styles.row}>
                <span className={styles.key}>{s.social}</span>
                <ExtLink href={s.href}>{s.link}</ExtLink>
              </div>
            ))}
          </div>
        );
        break;

      case 'resume':
        router.push('/resume');
        out = (
          <div>
            Opening resume.pdf… Direct download:{' '}
            <ExtLink href={profile.resume.download}>resume.pdf</ExtLink>
          </div>
        );
        break;

      case 'github':
        window.open(`https://github.com/${profile.github}`, '_blank', 'noopener');
        out = <div>Opening github.com/{profile.github}…</div>;
        break;

      case 'ls':
        out = (
          <div className={styles.ls}>
            {files.map((f) => (
              <button
                type="button"
                key={f.name}
                className={`${styles.file} ${router.pathname === f.path ? styles.accent : ''}`}
                onClick={() => router.push(f.path)}
              >
                {f.name}
              </button>
            ))}
          </div>
        );
        break;

      case 'open': {
        const file = arg ? resolveFile(arg) : files[0];
        if (!file) {
          out = (
            <div className={styles.error}>
              {first}: no such file: {arg}. Try <span className={styles.cmd}>ls</span>.
            </div>
          );
        } else {
          router.push(file.path);
          out = <div className={styles.muted}>Opened {file.name}</div>;
        }
        break;
      }

      case 'pwd':
        out = <div>{current ? `/home/${profile.github}/portfolio/${current.name}` : router.pathname}</div>;
        break;

      case 'theme': {
        if (!arg) {
          const active = getTheme();
          out = (
            <div>
              {themes.map((t) => (
                <div key={t.id}>
                  <span className={t.id === active ? styles.accent : ''}>
                    {t.id === active ? '● ' : '  '}
                    {t.id}
                  </span>{' '}
                  <span className={styles.muted}>{t.name}</span>
                </div>
              ))}
              <div className={styles.muted}>Usage: theme &lt;name&gt;</div>
            </div>
          );
        } else {
          const t = themes.find(
            (x) => x.id === arg.toLowerCase() || x.name.toLowerCase() === arg.toLowerCase()
          );
          if (t) {
            setTheme(t.id);
            out = <div>Theme set to {t.name}.</div>;
          } else {
            out = <div className={styles.error}>Unknown theme: {arg}. Run `theme` to list.</div>;
          }
        }
        break;
      }

      case 'history':
        out = (
          <div>
            {[...history, trimmed].map((h, i) => (
              <div key={i}>
                <span className={styles.muted}>{String(i + 1).padStart(4)}</span> {h}
              </div>
            ))}
          </div>
        );
        break;

      case 'date':
        out = <div>{new Date().toString()}</div>;
        break;

      case 'echo':
        out = <div>{arg}</div>;
        break;

      case 'neofetch':
        out = <Neofetch />;
        break;

      case 'node':
        if (/kaushal(.js)?$/i.test(arg)) {
          out = <ProfileJson />;
        } else {
          out = (
            <div className={styles.error}>
              Error: Cannot find module '{arg || '<script>'}'. Try <span className={styles.cmd}>node kaushal.js</span>
            </div>
          );
        }
        break;

      case 'sudo':
        out = <div className={styles.error}>Nice try. You are not in the sudoers file. 🙂</div>;
        break;

      case 'exit':
        setTerminalOpen(false);
        out = null;
        break;

      default:
        out = (
          <div className={styles.error}>
            command not found: {first}. Type <span className={styles.cmd}>help</span> for a list
            of commands.
          </div>
        );
    }

    push(echoLine, ...(out ? [out] : []));
  };

  const complete = () => {
    const parts = input.split(/\s+/);
    if (parts.length === 1) {
      const pool = [...Object.keys(COMMANDS), ...Object.keys(ALIASES)];
      const matches = pool.filter((c) => c.startsWith(parts[0].toLowerCase()));
      if (matches.length === 1) setInput(`${matches[0]} `);
      else if (matches.length > 1) push(<div className={styles.muted}>{matches.join('  ')}</div>);
      return;
    }
    const cmd = ALIASES[parts[0]] || parts[0];
    const partial = parts.slice(1).join(' ').toLowerCase();
    const pool =
      cmd === 'open' ? files.map((f) => f.name) : cmd === 'theme' ? themes.map((t) => t.id) : [];
    const matches = pool.filter((p) => p.toLowerCase().startsWith(partial));
    if (matches.length === 1) setInput(`${parts[0]} ${matches[0]}`);
    else if (matches.length > 1) push(<div className={styles.muted}>{matches.join('  ')}</div>);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(input);
      if (input.trim()) setHistory((h) => [...h, input.trim()]);
      setHistoryIndex(-1);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const idx = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(idx);
      setInput(history[idx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const idx = historyIndex + 1;
      if (idx >= history.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(idx);
        setInput(history[idx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      push(
        <div>
          <span className={styles.prompt}>
            {profile.github}@portfolios:<span className={styles.path}>{cwd}</span>$
          </span>{' '}
          {input}^C
        </div>
      );
      setInput('');
    }
  };

  const startResize = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = height;
    const onMove = (ev: globalThis.MouseEvent) => {
      const max = window.innerHeight - 160;
      setHeight(Math.min(max, Math.max(MIN_HEIGHT, startHeight + (startY - ev.clientY))));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    setMaximized(false);
  };

  if (!terminalOpen) return null;

  return (
    <section
      className={`relative flex min-h-[120px] shrink-0 flex-col border-t border-line bg-panel font-mono text-[13px] text-editor-fg ${
        maximized ? 'h-[85%]' : ''
      }`}
      style={maximized ? undefined : { height }}
      aria-label="Terminal"
    >
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize terminal"
        className="absolute inset-x-0 -top-[3px] z-10 h-1.5 cursor-ns-resize hover:bg-accent"
        onMouseDown={startResize}
      />
      <header className="flex h-[35px] shrink-0 items-center justify-between px-3 font-ui">
        <nav className="flex gap-5 text-[11px] uppercase tracking-wide">
          {['Problems', 'Output', 'Debug Console', 'Ports'].map((t) => (
            <span key={t} className="hidden py-1 text-muted sm:inline">
              {t}
            </span>
          ))}
          <span className="border-b border-accent py-1 text-editor-fg">Terminal</span>
        </nav>
        <div className="flex items-center gap-0.5 text-editor-fg">
          <span className="mr-2 hidden items-center gap-1 text-xs text-muted sm:flex">
            <VscTerminal /> bash
          </span>
          {[
            { label: 'New Terminal', Icon: VscAdd, onClick: () => setLines([{ id: idRef.current++, node: banner() }]) },
            { label: 'Clear Terminal', Icon: VscTrash, onClick: () => setLines([]) },
            {
              label: maximized ? 'Restore Panel Size' : 'Maximize Panel Size',
              Icon: maximized ? VscChevronDown : VscChevronUp,
              onClick: () => setMaximized((m) => !m),
            },
            { label: 'Close Panel (Ctrl+`)', Icon: VscClose, onClick: () => setTerminalOpen(false) },
          ].map(({ label, Icon, onClick }) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              onClick={onClick}
              className="flex h-6 w-6 items-center justify-center rounded hover:bg-list-hover"
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </header>
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className="min-h-0 flex-1 cursor-text overflow-y-auto px-3 pb-3 leading-relaxed"
        ref={bodyRef}
        onClick={() => inputRef.current?.focus()}
      >
        {lines.map((l) => (
          <div key={l.id} className="whitespace-pre-wrap break-words">
            {l.node}
          </div>
        ))}
        <div className="flex items-center gap-2">
          <span className={styles.prompt}>
            {profile.github}@portfolios:<span className={styles.path}>{cwd}</span>$
          </span>
          <input
            ref={inputRef}
            className="min-w-0 flex-1 border-none bg-transparent font-mono text-editor-fg caret-accent outline-none focus-visible:outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal input"
          />
        </div>
      </div>
    </section>
  );
};

export default Terminal;
