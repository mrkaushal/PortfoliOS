import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { VscWarning, VscTerminal } from 'react-icons/vsc';
import { useUI } from '../components/UIContext';
import { files } from '../data';

const NotFoundPage = () => {
  const router = useRouter();
  const { setTerminalOpen } = useUI();
  const missing = router.asPath.replace(/^\//, '') || 'unknown';

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <VscWarning size={56} className="text-term-yellow" />
      <h1 className="font-display text-5xl font-semibold text-heading">404</h1>
      <p>
        The editor could not be opened because the file{' '}
        <code className="rounded bg-list-hover px-1.5 py-0.5 font-mono text-accent">{missing}</code> was not found.
      </p>
      <p className="text-sm text-muted">Try opening one of these instead:</p>
      <ul className="flex max-w-xl flex-wrap justify-center gap-x-5 gap-y-2">
        {files.map((f) => (
          <li key={f.path}>
            <Link href={f.path}>
              <a className="vs-link flex items-center gap-1.5 text-sm">
                <Image src={f.icon} alt="" width={14} height={14} />
                {f.name}
              </a>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" className="vs-btn mt-2" onClick={() => setTerminalOpen(true)}>
        <VscTerminal /> Open Terminal
      </button>
    </div>
  );
};

export async function getStaticProps() {
  return { props: { seo: { title: 'Page not found', noindex: true } } };
}

export default NotFoundPage;
