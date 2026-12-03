import { Html, Head, Main, NextScript } from 'next/document';
import { DEFAULT_THEME, themeInitScript } from '../data/themes';
import { settingsInitScript } from '../data/settings';
import { site } from '../data';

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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Fira+Code:wght@400;500&family=JetBrains+Mono:wght@400;500;700&family=Jost:wght@400;500;600&family=Source+Code+Pro:wght@400;500&display=swap"
        />
        {/* Applies saved theme + settings before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + settingsInitScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
