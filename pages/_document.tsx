import { Html, Head, Main, NextScript } from 'next/document';
import { DEFAULT_THEME, themeInitScript } from '../data/themes';
import { settingsInitScript } from '../data/settings';
import { site } from '../data';
import { bootInitScript } from '../components/BootScreen';

export default function Document() {
  return (
    <Html lang={site.language} data-theme={DEFAULT_THEME}>
      <Head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content={site.themeColor} />
        <meta name="color-scheme" content="dark light" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/vscode_icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        {/* Applies saved theme + settings before first paint (no flash), and decides whether the boot screen plays. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + settingsInitScript + bootInitScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
