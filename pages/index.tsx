import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import {
  VscCode,
  VscMail,
  VscPlay,
  VscCloudDownload,
  VscSymbolColor,
  VscAccount,
  VscBook,
  VscGithubAlt,
  VscArrowRight,
  VscLocation,
} from 'react-icons/vsc';
import { useUI } from '../components/UIContext';
import { useReducedMotion } from '../components/SettingsContext';
import { Reveal, CountUp, StatusDot, useTypewriter, spotlight, SocialIcon, socialLabel } from '../components/ui';
import { ProjectImage } from '../components/ProjectCard';
import ArticleCard from '../components/ArticleCard';
import { getLatestFeed } from '../lib/feed';
import type { FeedItem } from '../types/content';
import { profile, skills, projects, socials, stats } from '../data';

/* ---- The animated "kaushal.js" editor window ---- */
const codeLines = () => {
  const s = (t: string) => <span className="text-syn-string">&apos;{t}&apos;</span>;
  const k = (t: string) => <span className="text-syn-prop">{t}</span>;
  const topSkills = Object.values(skills).flat().slice(0, 4);
  return [
    <><span className="text-syn-keyword">const</span> <span className="text-syn-fn">kaushal</span> = {'{'}</>,
    <>  {k('name')}: {s(profile.name)},</>,
    <>  {k('role')}: {s(profile.roles[0])},</>,
    <>  {k('location')}: {s(profile.location)},</>,
    <>  {k('skills')}: [{topSkills.map((t, i) => <span key={t}>{s(t)}{i < topSkills.length - 1 ? ', ' : ''}</span>)}],</>,
    <>  {k('available')}: <span className="text-syn-keyword">{String(Boolean(profile.status))}</span>,</>,
    <>{'};'}</>,
    <> </>,
    <><span className="text-syn-keyword">export default</span> <span className="text-syn-fn">kaushal</span>;</>,
  ];
};

const CodeWindow = ({ onRun }: { onRun: () => void }) => {
  const reduced = useReducedMotion();
  const lines = codeLines();
  const [shown, setShown] = useState(lines.length);

  useEffect(() => {
    if (reduced) return undefined;
    setShown(0);
    const id = setInterval(() => setShown((n) => (n >= lines.length ? n : n + 1)), 180);
    return () => clearInterval(id);
  }, [reduced, lines.length]);

  return (
    <div className="vs-card spotlight overflow-hidden shadow-widget" onMouseMove={spotlight}>
      <div className="flex items-center justify-between border-b border-line bg-tabs pl-3 text-[13px]">
        <div className="flex items-center gap-2 py-2">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </span>
          <span className="ml-2 flex items-center gap-1.5 text-tab-active-fg">
            <Image src="/js_icon.svg" alt="" width={14} height={14} /> kaushal.js
          </span>
        </div>
        <button
          type="button"
          onClick={onRun}
          className="flex items-center gap-1.5 px-3 py-2 text-term-green hover:bg-list-hover"
          title="Run kaushal.js in the terminal"
        >
          <VscPlay /> Run
        </button>
      </div>
      <pre className="overflow-x-auto py-3 font-mono text-[13px] leading-6 sm:text-sm" aria-label="Code describing Kaushal">
        {lines.map((line, i) => (
          <div key={i} className={`flex transition-opacity duration-300 ${i < shown ? 'opacity-100' : 'opacity-0'}`}>
            <span className="w-10 shrink-0 select-none pr-4 text-right text-muted opacity-60">{i + 1}</span>
            <code className="whitespace-pre text-editor-fg">
              {line}
              {i === Math.min(shown, lines.length) - 1 && <span className="cursor ml-0.5" />}
            </code>
          </div>
        ))}
      </pre>
    </div>
  );
};

const explore = [
  { Icon: VscAccount, title: 'About me', desc: 'Experience, education and the skills I work with.', href: '/about' },
  { Icon: VscCode, title: 'Projects', desc: "Stuff I've built so far — or am building right now.", href: '/projects' },
  { Icon: VscBook, title: 'Posts & articles', desc: 'Latest LinkedIn posts and blog articles.', href: '/articles' },
  { Icon: VscGithubAlt, title: 'GitHub', desc: 'Latest repositories and contribution graph.', href: '/github' },
  { Icon: VscCloudDownload, title: 'Resume', desc: 'View it online, print it, or grab the PDF.', href: '/resume' },
  { Icon: VscSymbolColor, title: 'Make it yours', desc: 'Pick a colour theme, font and more.', href: '/settings' },
];

export default function HomePage({ articles }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { runInTerminal } = useUI();
  const role = useTypewriter(profile.roles);
  const featured = [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))).slice(0, 3);

  const statItems = [
    { label: 'Coding since', value: stats.since, plain: true },
    { label: 'Projects', value: stats.projects },
    { label: 'Roles', value: stats.roles },
    { label: 'Skills', value: stats.skills },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12 lg:py-14">
      {/* Hero */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="min-w-0">
          {profile.status && (
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-widget px-3 py-1 text-xs">
              <StatusDot /> {profile.status}
            </p>
          )}
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-heading sm:text-6xl lg:text-7xl">
            {profile.name}
          </h1>
          <p className="mt-4 h-8 font-mono text-lg text-accent sm:text-xl" aria-live="polite">
            <span className="text-syn-comment">{'> '}</span>
            {role}
            <span className="cursor ml-1" />
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{profile.tagline}</p>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
            <VscLocation /> {profile.location}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/projects" className="vs-btn">
                <VscCode /> View my work
              
            </Link>
            <Link href="/contact" className="vs-btn-secondary">
                <VscMail /> Get in touch
              
            </Link>
          </div>

          <ul className="mt-8 flex gap-2" aria-label="Social links">
            {socials.slice(0, 6).map((s) => (
              <li key={s.social}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={socialLabel(s.social)}
                  title={socialLabel(s.social)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                >
                  <SocialIcon social={s.social} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <CodeWindow onRun={() => runInTerminal('node kaushal.js')} />
          <p className="mt-3 text-center text-xs text-muted">
            Press <b>Run</b> — or open the terminal with <kbd className="font-mono">Ctrl+`</kbd> and type{' '}
            <button type="button" className="vs-link font-mono" onClick={() => runInTerminal('neofetch')}>
              neofetch
            </button>
          </p>
        </div>
      </section>

      {/* Stats */}
      <Reveal as="section" className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-4" aria-label="Quick stats">
        {statItems.map((s) => (
          <div key={s.label} className="bg-editor p-5 text-center">
            <p className="font-display text-4xl font-semibold text-heading">
              {s.plain ? s.value : <CountUp to={s.value} />}
              {!s.plain && <span className="text-accent">+</span>}
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-muted">{s.label}</p>
          </div>
        ))}
      </Reveal>

      {/* Featured work */}
      <section className="mt-16">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold text-heading">Featured work</h2>
          <Link href="/projects" className="vs-link flex items-center gap-1 text-sm">
              All projects <VscArrowRight />
            
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={i * 100}>
              <Link href="/projects" className="vs-card spotlight group block h-full overflow-hidden hover:border-accent" onMouseMove={spotlight}>
                  <ProjectImage project={p} />
                  <div className="p-4">
                    <h3 className="font-semibold text-heading group-hover:text-accent">{p.name}</h3>
                    <p className="mt-1 text-sm text-muted">{p.description}</p>
                  </div>
                
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Latest articles */}
      {articles.length > 0 && (
        <section className="mt-16">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold text-heading">Latest articles</h2>
            <Link href="/articles" className="vs-link flex items-center gap-1 text-sm">
              All posts <VscArrowRight />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {articles.map((a, i) => (
              <Reveal key={a.id} delay={i * 100} className="h-full">
                <ArticleCard item={a} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Explore */}
      <section className="mt-16">
        <h2 className="mb-5 font-display text-3xl font-semibold text-heading">Explore</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {explore.map(({ Icon, title, desc, href }, i) => (
            <Reveal key={href} delay={i * 60}>
              <Link href={href} className="vs-card spotlight group flex h-full items-start gap-3 p-4 hover:border-accent" onMouseMove={spotlight}>
                  <Icon size={22} className="mt-0.5 shrink-0 text-accent transition-transform group-hover:scale-110" />
                  <div>
                    <h3 className="flex items-center gap-1 font-semibold text-heading">
                      {title}
                      <VscArrowRight className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                    </h3>
                    <p className="mt-0.5 text-sm text-muted">{desc}</p>
                  </div>
                
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <p className="mt-12 text-center text-xs text-muted">
        Tip: <kbd className="font-mono">Ctrl+P</kbd> to jump to any file · <kbd className="font-mono">Ctrl+Shift+P</kbd> for commands
      </p>
    </div>
  );
}

export const getStaticProps: GetStaticProps<{ articles: FeedItem[] }> = async () => ({
  props: { articles: await getLatestFeed(3) },
  revalidate: 600, // pick up new blog articles at most every 10 minutes
});
