import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useRouter } from 'next/router';
import { findFile, profile, projects, skills } from '../data';
import changelog from '../data/changelog';
import { themes } from '../data/themes';
import { ASCII_LOGO } from '../lib/logo';

/**
 * BOOT SCREEN
 * -----------
 * The PortfoliOS preloader: the KP logo types itself in, a boot log reports what
 * is loading, then the screen dissolves into the workbench.
 *
 * It is server-rendered and animated with CSS (styles/globals.css → .boot), so it
 * shows on first paint, before any JavaScript, and adds no requests. The page's
 * content is already in the HTML underneath, so search engines are unaffected.
 *
 * It plays once per browser session. It is skipped (by `bootInitScript`, before
 * paint) for repeat views, with reduced motion, or when the "Startup Screen"
 * setting is off; it never shows without JavaScript. Any key or click skips it.
 */

const SESSION_KEY = 'portfolios:booted';

/** Runs in <head> after the settings script: marks <html data-skip-boot> when the boot screen shouldn't play. */
export const bootInitScript = `(function(){try{var d=document.documentElement,s=JSON.parse(localStorage.getItem('settings')||'{}');if(sessionStorage.getItem('${SESSION_KEY}')||s['workbench.startupScreen']===false||d.hasAttribute('data-reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.setAttribute('data-skip-boot','');}catch(e){}})();`;

// The theme is only known in the browser, so CSS fills in its name before first paint.
const themeNameCss = themes
  .map((t) => `[data-theme='${t.id}'] .boot-theme::after{content:${JSON.stringify(t.name)}}`)
  .join('');

const version = changelog[0]?.version;
const skillCount = Object.values(skills).flat().length;

// Stagger: logo rows, then each boot-log line (ms).
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const BootScreen = () => {
  const router = useRouter();
  const [phase, setPhase] = useState<'booting' | 'leaving' | 'done'>('booting');
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (document.documentElement.hasAttribute('data-skip-boot')) {
      setPhase('done');
      return undefined;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // storage blocked: it will simply play again next time
    }

    let left = false;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    const leave = () => {
      if (left) return;
      left = true;
      setPhase('leaving');
      doneTimer = setTimeout(() => setPhase('done'), 450);
    };

    // Leave a beat after the progress bar fills (it may already have, if the page was slow to load).
    const HOLD_MS = 280;
    const bar = barRef.current;
    const anims = bar?.getAnimations?.() ?? [];
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    const afterBar = () => {
      holdTimer = setTimeout(leave, HOLD_MS);
    };
    const fallback = setTimeout(leave, 1800);
    if (anims.length) void Promise.all(anims.map((a) => a.finished)).then(afterBar, leave);

    const skip = () => leave();
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('pointerdown', skip, { once: true });
    return () => {
      clearTimeout(fallback);
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);

  if (phase === 'done') return null;

  const file = findFile(router.pathname)?.name ?? 'home.jsx';
  const log = [
    <>mounting <span className="boot-path">~/portfolio</span></>,
    <>loading theme <span className="boot-theme" /></>,
    <>indexing {projects.length} projects · {skillCount} skills</>,
    <>starting bash <span className="boot-dim">(in your browser)</span></>,
  ];

  return (
    <div className={`boot${phase === 'leaving' ? ' is-leaving' : ''}`} aria-hidden="true">
      <style dangerouslySetInnerHTML={{ __html: themeNameCss }} />
      <div className="boot-scan" />
      <div className="boot-inner">
        <pre className="boot-logo">
          {ASCII_LOGO.map((row, i) => (
            <span key={i} style={delay(i * 70)}>
              {row}
            </span>
          ))}
        </pre>
        <p className="boot-title" style={delay(380)}>
          PortfoliOS{version ? ` ${version}` : ''} <span className="boot-dim">· {profile.name}</span>
        </p>

        <ul className="boot-log">
          {log.map((line, i) => (
            <li key={i} className="boot-line" style={delay(460 + i * 100)}>
              <span className="boot-ok">[  ok  ]</span> {line}
            </li>
          ))}
          <li className="boot-line" style={delay(460 + log.length * 100)}>
            <span className="boot-prompt">
              {profile.github}@portfolios:<span className="boot-path">~</span>$
            </span>{' '}
            open {file}
            <span className="cursor ml-1" />
          </li>
        </ul>

        <div className="boot-bar">
          <i ref={barRef} />
        </div>
        <p className="boot-hint">
          <span className="boot-hint-keys">Press any key to skip</span>
          <span className="boot-hint-touch">Tap to skip</span>
        </p>
      </div>
    </div>
  );
};

export default BootScreen;
