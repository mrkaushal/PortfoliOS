import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

// VS Code style progress bar shown while a page is loading.
const PageLoader = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      setLoading(true);
      clearTimeout(timer);
      timer = setTimeout(() => setLoading(false), 5000); // safety net
    };
    const stop = () => {
      clearTimeout(timer);
      setLoading(false);
    };

    router.events.on('routeChangeStart', start);
    router.events.on('routeChangeComplete', stop);
    router.events.on('routeChangeError', stop);
    return () => {
      clearTimeout(timer);
      router.events.off('routeChangeStart', start);
      router.events.off('routeChangeComplete', stop);
      router.events.off('routeChangeError', stop);
    };
  }, [router]);

  if (!loading) return null;

  return (
    <div className="absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden" role="progressbar" aria-label="Loading">
      <div className="h-full w-1/4 animate-progress bg-accent" />
    </div>
  );
};

export default PageLoader;
