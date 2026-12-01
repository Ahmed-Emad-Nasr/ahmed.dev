import localFont from "next/font/local";

/*
 * ═══ app/ar/fonts.ts — the font of the Arabic pages ═══
 *
 * Cairo (variable, Arabic + Latin) — the same Google Fonts files, kept in
 * app/fonts (from Fontsource) and self-hosted by next/font/local like the
 * fonts in app/fonts.ts, so the build never reaches Google. Only the Arabic
 * pages import this file, so the rest of the site never downloads it.
 *
 * Two files, as Google serves it: the Arabic letters and the Latin ones.
 * arabicFont.variable (put it on the page's lang="ar" wrapper) sets
 * --font-arabic to both, Arabic first; the .lang-ar rules in globals.css put
 * it first in the display / body stacks there.
 */
const cairoArabic = localFont({
  src: "../fonts/cairo-arabic.woff2",
  weight: "200 1000",
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC" }],
  display: "swap",
  variable: "--font-arabic-ar",
  /* No fallback here: Latin letters must reach the Latin Cairo file below,
     not a system font listed first */
  fallback: [],
  adjustFontFallback: false,
});

const cairoLatin = localFont({
  src: "../fonts/cairo-latin.woff2",
  weight: "200 1000",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  display: "swap",
  variable: "--font-arabic-latin",
  fallback: ["Tahoma", "Segoe UI", "sans-serif"],
});

export const arabicFont = { variable: `${cairoArabic.variable} ${cairoLatin.variable}` };
