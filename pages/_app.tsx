import type { AppProps } from 'next/app';
import Head from 'next/head';
import { fontVariables } from '../lib/fonts';
import Layout from '../components/Layout';
import BootScreen from '../components/BootScreen';
import Seo from '../components/Seo';
import { SettingsProvider } from '../components/SettingsContext';
import '../styles/globals.css';
import '../styles/themes.css';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <SettingsProvider>
      <Head>
        {/* Self-hosted web fonts as CSS variables (see lib/fonts.ts). */}
        <style id="font-vars" dangerouslySetInnerHTML={{ __html: fontVariables }} />
      </Head>
      <Layout>
        <Seo seo={pageProps.seo} />
        <Component {...pageProps} />
      </Layout>
      <BootScreen />
    </SettingsProvider>
  );
}

export default MyApp;
