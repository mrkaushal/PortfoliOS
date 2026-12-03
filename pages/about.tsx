import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import Link from 'next/link';
import Image from 'next/image';
import {
  VscBriefcase,
  VscMortarBoard,
  VscTools,
  VscPerson,
  VscPreview,
  VscJson,
  VscChevronRight,
  VscLocation,
  VscWatch,
  VscCloudDownload,
  VscMail,
  VscGitCommit,
} from 'react-icons/vsc';
import { Reveal, Segmented, SocialIcon, StatusDot, socialLabel, spotlight, useLocalTime } from '../components/ui';
import { profile, education, experience, skills, socials, stats, period } from '../data';

/* Short fake "commit hash" from text — stable between renders. */
const hash = (text: string): string => {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = (h * 33) ^ text.charCodeAt(i);
  return (h >>> 0).toString(16).padStart(7, '0').slice(0, 7);
};

const SectionTitle = ({ Icon, children, id }: { Icon: IconType; children: ReactNode; id: string }) => (
  <h2 id={id} className="vs-h2 flex scroll-mt-6 items-center gap-2">
    <Icon className="text-accent" size={22} aria-hidden="true" />
    {children}
  </h2>
);

/* ---------- git log style experience ---------- */
const GitLog = () => {
  const [open, setOpen] = useState<string | null>(experience[0]?.company ?? null);

  return (
    <ol className="relative font-mono text-sm">
      {experience.map((e, i) => {
        const expanded = open === e.company;
        const current = e.end === null || e.end === undefined;
        return (
          <li key={e.company} className="relative pb-6 pl-8 last:pb-0">
            {i < experience.length - 1 && (
              <span className="absolute bottom-0 left-[9px] top-5 w-0.5 bg-line" aria-hidden="true" />
            )}
            <VscGitCommit
              size={20}
              className={`absolute left-0 top-0.5 ${current ? 'text-term-green' : 'text-accent'}`}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setOpen(expanded ? null : e.company)}
              aria-expanded={expanded}
              className="group flex w-full flex-wrap items-baseline gap-x-2 text-left"
            >
              <span className="text-term-yellow">{hash(e.company)}</span>
              {current && (
                <span className="px-1 text-xs text-term-blue">
                  (<span className="text-term-green">HEAD -&gt; main</span>)
                </span>
              )}
              <span className="font-ui font-semibold text-heading group-hover:text-accent">{e.role}</span>
              <span className="font-ui text-editor-fg">@ {e.company}</span>
              <span className="ml-auto text-xs text-muted">{period(e)}</span>
            </button>
            <div
              className={`grid transition-all duration-300 ${expanded ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            >
              <div className="overflow-hidden">
                <div className="vs-card flex gap-4 p-4 font-ui">
                  {e.logo && (
                    <img src={e.logo} alt={`${e.company} logo`} className="h-12 w-12 shrink-0 rounded bg-white object-contain p-0.5" loading="lazy" />
                  )}
                  <div>
                    <p className="leading-relaxed">{e.description}</p>
                    {e.tags && e.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {e.tags.map((t) => (
                          <span key={t} className="vs-chip">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

/* ---------- Collapsible JSON tree (Source view) ---------- */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const JsonNode = ({ name, value, depth = 0 }: { name?: string | number; value: Json; depth?: number }) => {
  const isObj = value && typeof value === 'object';
  const [open, setOpen] = useState(depth < 2);
  const pad = { paddingLeft: depth * 16 };
  const key = name !== undefined && (
    <>
      <span className="text-syn-prop">&quot;{name}&quot;</span>
      <span className="text-syn-punct">:&nbsp;</span>
    </>
  );

  if (!isObj) {
    const v =
      typeof value === 'string' ? (
        <span className="text-syn-string">&quot;{value}&quot;</span>
      ) : (
        <span className="text-syn-number">{String(value)}</span>
      );
    return (
      <div style={pad} className="whitespace-pre-wrap break-words">
        {key}
        {v}
      </div>
    );
  }

  const entries: [string | number, Json][] = Array.isArray(value)
    ? value.map((v, i): [number, Json] => [i, v])
    : Object.entries(value as Record<string, Json>);
  const [o, c] = Array.isArray(value) ? ['[', ']'] : ['{', '}'];
  return (
    <div>
      <button type="button" style={pad} onClick={() => setOpen(!open)} className="flex items-center hover:bg-list-hover" aria-expanded={open}>
        <VscChevronRight className={`-ml-4 transition-transform ${open ? 'rotate-90' : ''}`} />
        {key}
        <span className="text-syn-punct">{o}</span>
        {!open && <span className="text-muted"> … {entries.length} items {c}</span>}
      </button>
      {open && (
        <>
          {entries.map(([k, v]) => (
            <JsonNode key={k} name={Array.isArray(value) ? undefined : k} value={v} depth={depth + 1} />
          ))}
          <div style={pad} className="text-syn-punct">{c}</div>
        </>
      )}
    </div>
  );
};

const AboutPage = () => {
  const [view, setView] = useState('preview');
  const [skillGroup, setSkillGroup] = useState('All');
  const time = useLocalTime(profile.timezone);

  const source = useMemo<Json>(
    () => ({
      name: profile.name,
      roles: profile.roles,
      location: profile.location,
      summary: profile.summary.join(' '),
      skills,
      experience: experience.map((e) => ({ role: e.role, company: e.company, period: period(e) })),
      education: education.map((e) => ({ degree: e.degree, school: e.school, period: period(e), grade: e.grade })),
      socials: Object.fromEntries(socials.map((s) => [s.social, s.href])),
    }),
    []
  );

  const groups = ['All', ...Object.keys(skills)];
  const visibleSkills =
    skillGroup === 'All'
      ? Object.entries(skills).flatMap(([g, list]) => list.map((s) => ({ s, g })))
      : skills[skillGroup].map((s) => ({ s, g: skillGroup }));

  return (
    <article className="mx-auto max-w-5xl px-6 py-10 md:px-12">
      {/* Profile header */}
      <header className="vs-card spotlight relative overflow-hidden p-6 md:p-8" onMouseMove={spotlight}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-28 w-28 shrink-0">
            <div className="absolute -inset-1 animate-spin-slow rounded-full bg-[conic-gradient(var(--accent),transparent,var(--accent))] opacity-70" aria-hidden="true" />
            <Image src={profile.avatar} alt={`Photo of ${profile.name}`} width={112} height={112} className="relative rounded-full border-4 border-widget" priority />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs text-syn-comment">&lt;!-- about.html --&gt;</p>
            <h1 className="font-display text-4xl font-semibold text-heading md:text-5xl">{profile.name}</h1>
            <p className="mt-1 text-lg text-accent">{profile.roles.slice(0, 2).join(' · ')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="flex items-center gap-1"><VscLocation /> {profile.location}</span>
              {time && <span className="flex items-center gap-1"><VscWatch /> {time} local time</span>}
              {profile.status && <span className="flex items-center gap-2"><StatusDot /> {profile.status}</span>}
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/resume">
            <a className="vs-btn"><VscCloudDownload /> Resume</a>
          </Link>
          <Link href="/contact">
            <a className="vs-btn-secondary"><VscMail /> Contact</a>
          </Link>
          <ul className="flex gap-1.5 sm:ml-auto" aria-label="Social links">
            {socials.map((s) => (
              <li key={s.social}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={socialLabel(s.social)} title={socialLabel(s.social)} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-list-hover hover:text-accent">
                  <SocialIcon social={s.social} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* View switch */}
      <div className="sticky top-0 z-10 -mx-2 mt-6 flex items-center justify-between gap-3 bg-editor px-2 py-2">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: 'preview', label: 'Preview', icon: <VscPreview /> },
            { value: 'source', label: 'about.json', icon: <VscJson /> },
          ]}
        />
        {view === 'preview' && (
          <nav aria-label="On this page" className="hidden gap-3 text-xs text-muted sm:flex">
            {['about', 'skills', 'experience', 'education'].map((id) => (
              <a key={id} href={`#${id}`} className="capitalize hover:text-accent">{id}</a>
            ))}
          </nav>
        )}
      </div>

      {view === 'source' ? (
        <div className="vs-card mt-4 overflow-x-auto p-4 pl-8 font-mono text-[13px] leading-6">
          <JsonNode value={source} />
        </div>
      ) : (
        <>
          <SectionTitle Icon={VscPerson} id="about">A little bit about me</SectionTitle>
          {profile.summary.map((p) => (
            <p key={p.slice(0, 24)} className="mb-4 max-w-3xl text-lg leading-relaxed">{p}</p>
          ))}
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Based in', profile.location],
              ['Coding since', stats.since],
              ['Focus', profile.roles[0]],
              ['Projects', `${stats.projects}+ shipped`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md border border-line p-3">
                <p className="text-[11px] uppercase tracking-widest text-muted">{k}</p>
                <p className="mt-1 font-semibold text-heading">{v}</p>
              </div>
            ))}
          </div>

          <SectionTitle Icon={VscTools} id="skills">Skills</SectionTitle>
          <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Skill groups">
            {groups.map((g) => (
              <button key={g} type="button" role="tab" aria-selected={skillGroup === g} onClick={() => setSkillGroup(g)} className="tab-pill border border-line">
                {g}
                <span className="ml-1.5 text-[11px] opacity-60">{g === 'All' ? stats.skills : skills[g].length}</span>
              </button>
            ))}
          </div>
          <ul className="flex flex-wrap gap-2">
            {visibleSkills.map(({ s, g }, i) => (
              <li
                key={`${g}-${s}`}
                className="animate-fade-in rounded-md border border-line bg-widget px-3 py-1.5 text-sm transition hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                style={{ animationDelay: `${i * 25}ms` }}
                title={g}
              >
                {s}
              </li>
            ))}
          </ul>

          <SectionTitle Icon={VscBriefcase} id="experience">Experience</SectionTitle>
          <p className="-mt-2 mb-5 font-mono text-xs text-muted">$ git log --graph --oneline career · click a commit to expand</p>
          <GitLog />

          <SectionTitle Icon={VscMortarBoard} id="education">Education</SectionTitle>
          <div className="grid gap-4 md:grid-cols-3">
            {education.map((e, i) => (
              <Reveal key={e.school} delay={i * 80}>
                <div className="vs-card spotlight flex h-full flex-col p-5" onMouseMove={spotlight}>
                  <div className="flex items-center justify-between gap-3">
                    <img src={e.logo} alt={`${e.school} logo`} className="h-11 w-11 rounded bg-white object-contain p-0.5" loading="lazy" />
                    <span className="rounded-full bg-list-active px-2.5 py-0.5 font-mono text-xs text-accent">{e.grade}</span>
                  </div>
                  <h3 className="mt-4 font-semibold text-heading">{e.degree}</h3>
                  <p className="text-sm text-accent">{e.school}</p>
                  <p className="font-mono text-xs text-muted">{period(e)}</p>
                  <p className="mt-3 text-sm leading-relaxed">{e.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </>
      )}
    </article>
  );
};

export async function getStaticProps() {
  return { props: {} };
}

export default AboutPage;
