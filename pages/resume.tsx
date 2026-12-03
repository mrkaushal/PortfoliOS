import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  VscCloudDownload,
  VscLinkExternal,
  VscFilePdf,
  VscPreview,
  VscListTree,
  VscCopy,
  VscCheck,
  VscLocation,
  VscMail,
  VscGlobe,
} from 'react-icons/vsc';
import { FiPrinter } from 'react-icons/fi';
import { Segmented, SocialIcon, useCopy } from '../components/ui';
import { profile, site, experience, education, skills, socials, projects, period } from '../data';

const SECTIONS = [
  { id: 'r-summary', label: 'Summary' },
  { id: 'r-experience', label: 'Experience' },
  { id: 'r-education', label: 'Education' },
  { id: 'r-skills', label: 'Skills' },
  { id: 'r-projects', label: 'Projects' },
];

const H2 = ({ id, children }: { id: string; children: ReactNode }) => (
  <h2 id={id} className="mb-3 mt-8 scroll-mt-4 border-b border-line pb-1 text-xs font-bold uppercase tracking-[0.2em] text-accent first:mt-0 print:text-black">
    {children}
  </h2>
);

/* The resume as an HTML document — readable by search engines and printable. */
const ResumeDocument = () => {
  const website = socials.find((s) => s.social === 'website');
  return (
    <div className="mx-auto max-w-[820px] rounded-md border border-line bg-widget p-8 shadow-widget md:p-12 print:max-w-none print:border-0 print:p-0 print:text-black print:shadow-none">
      <header className="border-b border-line pb-6">
        <h1 className="font-display text-4xl font-semibold text-heading print:text-black">{profile.name}</h1>
        <p className="mt-1 text-lg text-accent">{profile.roles.slice(0, 2).join(' · ')}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted print:text-black">
          <li className="flex items-center gap-1"><VscLocation /> {profile.location}</li>
          <li><a href={`mailto:${profile.email}`} className="flex items-center gap-1 hover:text-accent"><VscMail /> {profile.email}</a></li>
          {website && (
            <li><a href={website.href} className="flex items-center gap-1 hover:text-accent"><VscGlobe /> {website.link}</a></li>
          )}
          {socials
            .filter((s) => ['github', 'linkedin'].includes(s.social))
            .map((s) => (
              <li key={s.social}>
                <a href={s.href} className="flex items-center gap-1 hover:text-accent"><SocialIcon social={s.social} /> {s.link}</a>
              </li>
            ))}
        </ul>
      </header>

      <div className="pt-6 text-[15px] leading-relaxed">
        <H2 id="r-summary">Summary</H2>
        <p>{profile.summary[0]}</p>

        <H2 id="r-experience">Experience</H2>
        <div className="space-y-5">
          {experience.map((e) => (
            <section key={e.company} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold text-heading print:text-black">{e.role}</h3>
                <span className="font-mono text-xs text-muted">{period(e)}</span>
              </div>
              <p className="text-sm text-accent">{e.company}</p>
              <p className="mt-1 text-sm">{e.description}</p>
            </section>
          ))}
        </div>

        <H2 id="r-education">Education</H2>
        <div className="space-y-4">
          {education.map((e) => (
            <section key={e.school} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold text-heading print:text-black">{e.degree}</h3>
                <span className="font-mono text-xs text-muted">{period(e)}</span>
              </div>
              <p className="text-sm text-accent">{e.school} · {e.grade}</p>
            </section>
          ))}
        </div>

        <H2 id="r-skills">Skills</H2>
        <dl className="grid gap-2 sm:grid-cols-[160px_1fr]">
          {Object.entries(skills).map(([group, list]) => (
            <div key={group} className="contents">
              <dt className="text-sm font-semibold text-heading print:text-black">{group}</dt>
              <dd className="text-sm">{list.join(' · ')}</dd>
            </div>
          ))}
        </dl>

        <H2 id="r-projects">Selected projects</H2>
        <ul className="space-y-2">
          {projects.map((p) => (
            <li key={p.id} className="text-sm">
              <span className="font-semibold text-heading print:text-black">{p.name}</span> — {p.description}
              {p.demo && (
                <> <a href={p.demo} className="vs-link print:text-black">{p.demo.replace(/^https?:\/\//, '')}</a></>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const ResumePage = () => {
  const [view, setView] = useState<'overview' | 'pdf'>('overview');
  const [active, setActive] = useState(SECTIONS[0].id);
  const [copied, copy] = useCopy();
  const docRef = useRef<HTMLDivElement>(null);
  const openUrl = profile.resume.view.replace('/preview', '/view');

  // Highlight the outline entry for the section in view.
  useEffect(() => {
    if (view !== 'overview') return undefined;
    const root = document.getElementById('editor-content');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { root, rootMargin: '0px 0px -70% 0px' }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [view]);

  return (
    <div className="flex min-h-full flex-col">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sidebar px-4 py-2 text-[13px] print:hidden">
        <div className="flex items-center gap-3">
          <VscFilePdf className="text-term-red" size={18} aria-hidden="true" />
          <Segmented
            label="Resume view"
            value={view}
            onChange={setView}
            options={[
              { value: 'overview', label: 'Overview', icon: <VscPreview /> },
              { value: 'pdf', label: 'resume.pdf', icon: <VscFilePdf /> },
            ]}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="vs-btn-secondary py-1" onClick={() => copy(`${site.url}/resume`, 'link')}>
            {copied === 'link' ? <VscCheck /> : <VscCopy />} {copied === 'link' ? 'Copied!' : 'Copy link'}
          </button>
          {view === 'overview' ? (
            <button type="button" className="vs-btn-secondary py-1" onClick={() => window.print()}>
              <FiPrinter /> Print
            </button>
          ) : (
            <a href={openUrl} target="_blank" rel="noreferrer" className="vs-btn-secondary py-1">
              <VscLinkExternal /> Open
            </a>
          )}
          <a href={profile.resume.download} rel="noreferrer" className="vs-btn py-1">
            <VscCloudDownload /> Download PDF
          </a>
        </div>
      </div>

      {view === 'pdf' ? (
        <iframe
          title={`${profile.name} resume PDF`}
          className="min-h-[80vh] w-full flex-1 border-0 bg-list-hover"
          src={profile.resume.view}
          allow="autoplay"
          loading="lazy"
        />
      ) : (
        <div className="flex gap-8 px-4 py-8 md:px-8 print:block print:p-0">
          <div className="min-w-0 flex-1" ref={docRef}>
            <ResumeDocument />
          </div>
          {/* Outline */}
          <nav aria-label="Resume outline" className="sticky top-16 hidden h-fit w-48 shrink-0 text-[13px] xl:block print:hidden">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
              <VscListTree /> Outline
            </p>
            <ul className="border-l border-line">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`-ml-px block border-l py-1 pl-3 transition-colors ${
                      active === s.id ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-editor-fg'
                    }`}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
};

export async function getStaticProps() {
  return { props: {} };
}

export default ResumePage;
