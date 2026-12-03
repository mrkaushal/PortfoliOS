/**
 * Web fonts, self-hosted by next/font: downloaded at build time and served from this
 * site, so there's no render-blocking request to Google Fonts and no layout shift
 * (each font gets a size-matched fallback while it loads).
 *
 * Each font is exposed as a CSS variable (see `fontVariables`), used by
 * styles/themes.css and data/settings.ts. Only the default monospace font is
 * preloaded; the others download only when a theme or setting actually uses them.
 */
import { Cormorant_Garamond, Fira_Code, JetBrains_Mono, Jost, Source_Code_Pro } from 'next/font/google';

const jetbrains = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap' });
const firaCode = Fira_Code({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', preload: false });
const sourceCodePro = Source_Code_Pro({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', preload: false });
// Used by the Kaushal Light / Dark themes only.
const jost = Jost({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', preload: false });
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
});

/** `:root { --ff-…: <font family> }` — rendered in the page <head> by _app. */
export const fontVariables = `:root{--ff-jetbrains:${jetbrains.style.fontFamily};--ff-fira:${firaCode.style.fontFamily};--ff-source-code:${sourceCodePro.style.fontFamily};--ff-jost:${jost.style.fontFamily};--ff-cormorant:${cormorant.style.fontFamily}}`;
