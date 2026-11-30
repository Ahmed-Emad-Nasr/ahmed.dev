import { JetBrains_Mono, Outfit } from "next/font/google";
import localFont from "next/font/local";

/*
 * ═══ app/fonts.ts — the site's FONTS ═══
 *
 * The Sensei-Dev font set via next/font: self-hosted, with size-adjusted
 * fallbacks. The Japanese families are not preloaded (fetched only when a
 * glyph needs them).
 *
 * Dela Gothic One, Noto Sans JP and Yuji Syuku are the same Google Fonts
 * files, kept here as their Latin cut (app/fonts/*-latin.woff2, from
 * Fontsource) instead of next/font/google: Google lists every Japanese
 * font in ~120 slices, so each of the three added a ~33 KB stylesheet of
 * @font-face rules that blocked the first paint and were almost never
 * used — the site's Japanese is drawn by its own Yuji Syuku cut
 * (app/fonts-yuji-site.css, every character the site uses), and any other
 * Japanese character falls back to the visitor's system font. `fontVariables` goes on
 * <html>; the --font-* stacks in globals.css read them. The site's own small
 * Yuji Syuku cut (app/fonts-yuji-site.css) sits first in the Japanese stacks.
 *
 * How a font reaches the page:
 *   Outfit(...) here  →  CSS variable --font-body-google on <html>
 *   →  globals.css: --font-body: var(--font-body-google), …
 *   →  Tailwind class `font-body` (or plain CSS font-family: var(--font-body)).
 *
 *   Role       Font              Tailwind class
 *   display    Dela Gothic One   font-display   (big headings)
 *   body       Outfit            font-body      (normal text)
 *   mono       JetBrains Mono    font-mono      (labels, code, terminal)
 *   jp         Noto Sans JP      font-jp        (Japanese text)
 *   jp brush   Yuji Syuku        font-jp-brush  (brush-style Japanese)
 *
 * HOW TO CHANGE A FONT: import another family from "next/font/google" (or
 * point localFont at another file), keep the same `variable` name, and
 * nothing else needs to change.
 */

/* Each file covers the Latin range of the Fontsource / Google "latin" cut
   (next/font needs it written out in every call) */
const displayFont = localFont({
  src: "./fonts/dela-gothic-one-latin.woff2",
  weight: "400",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  display: "swap",
  variable: "--font-display-google",
  fallback: ["Noto Sans JP", "system-ui", "sans-serif"],
});

const bodyFont = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body-google",
  fallback: ["system-ui", "sans-serif"],
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono-google",
  fallback: ["ui-monospace", "monospace"],
});

const jpFont = localFont({
  src: "./fonts/noto-sans-jp-latin.woff2",
  weight: "100 900",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  display: "swap",
  variable: "--font-jp-google",
  preload: false,
  fallback: ["Hiragino Sans", "Yu Gothic", "sans-serif"],
});

const jpBrushFont = localFont({
  src: "./fonts/yuji-syuku-latin.woff2",
  weight: "400",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  display: "swap",
  variable: "--font-jp-brush-google",
  preload: false,
  fallback: ["Noto Sans JP", "Yu Mincho", "serif"],
});

/* All the variable class names, joined — put on <html> in app/layout.tsx */
export const fontVariables = [
  displayFont.variable,
  bodyFont.variable,
  monoFont.variable,
  jpFont.variable,
  jpBrushFont.variable,
].join(" ");
