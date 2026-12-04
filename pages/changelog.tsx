import { useState } from 'react';
import Link from 'next/link';
import { VscArrowRight } from 'react-icons/vsc';
import changelog from '../data/changelog';
import { formatDate } from '../lib/format';
import type { ChangeType } from '../types/content';

// Letters and colours follow VS Code's source control view.
const TYPES: Record<ChangeType, { letter: string; label: string; color: string }> = {
  added: { letter: 'A', label: 'Added', color: 'text-term-green' },
  changed: { letter: 'M', label: 'Changed', color: 'text-syn-number' },
  fixed: { letter: 'F', label: 'Fixed', color: 'text-link' },
  removed: { letter: 'D', label: 'Removed', color: 'text-term-red' },
};

const allChanges = changelog.flatMap((r) => r.changes);

const ChangelogPage = () => {
  const [type, setType] = useState<ChangeType | null>(null);
  const releases = changelog
    .map((r) => ({ ...r, changes: r.changes.filter((c) => !type || c.type === type) }))
    .filter((r) => r.changes.length > 0);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 md:px-12">
      <h1 className="font-display text-4xl font-semibold text-heading md:text-5xl">Changelog</h1>
      <p className="mt-2 max-w-2xl text-muted">What&apos;s new on this site, release by release.</p>

      <div className="mt-6 flex flex-wrap gap-1.5" role="group" aria-label="Filter by type of change">
        {(Object.keys(TYPES) as ChangeType[]).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={type === t}
            onClick={() => setType(type === t ? null : t)}
            className="tab-pill border border-line"
          >
            <span className={`mr-1.5 font-mono font-semibold ${TYPES[t].color}`} aria-hidden="true">{TYPES[t].letter}</span>
            {TYPES[t].label} <span className="opacity-60">{allChanges.filter((c) => c.type === t).length}</span>
          </button>
        ))}
      </div>

      <ol className="mt-10">
        {releases.map((release, i) => (
          <li key={release.version} id={`v${release.version}`} className="relative scroll-mt-4 pb-12 pl-8 last:pb-0">
            {/* Commit graph */}
            {i < releases.length - 1 && <span className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-widget-border" aria-hidden="true" />}
            <span
              className={`absolute left-0 top-2.5 h-3 w-3 rounded-full border-2 border-accent ${
                release.version === changelog[0].version ? 'bg-accent' : 'bg-editor'
              }`}
              aria-hidden="true"
            />

            <h2 className="font-display text-2xl font-semibold text-heading">{release.title}</h2>
            <p className="mt-1 text-sm text-muted">
              <a href={`#v${release.version}`} className="vs-link font-mono">v{release.version}</a>
              <time dateTime={release.date} className="ml-3">{formatDate(release.date)}</time>
            </p>

            <ul className="mt-4 space-y-2.5">
              {release.changes.map((change) => (
                <li key={change.text} className="flex gap-3">
                  <span className={`w-3 shrink-0 font-mono font-semibold ${TYPES[change.type].color}`} title={TYPES[change.type].label}>
                    <span aria-hidden="true">{TYPES[change.type].letter}</span>
                    <span className="sr-only">{TYPES[change.type].label}:</span>
                  </span>
                  <span>
                    {change.text}{' '}
                    {change.href && (
                      <Link href={change.href} className="vs-link inline-flex items-center gap-1 whitespace-nowrap text-sm">
                        Take a look <VscArrowRight aria-hidden="true" />
                      </Link>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default ChangelogPage;
