import type { AppProps } from 'next/app';
import Layout from '../components/Layout';
import Seo from '../components/Seo';
import { SettingsProvider } from '../components/SettingsContext';
import '../styles/globals.css';
import '../styles/themes.css';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <SettingsProvider>
      <Layout>
        <Seo seo={pageProps.seo} />
        <Component {...pageProps} />
      </Layout>
    </SettingsProvider>
  );
}

export default MyApp;
