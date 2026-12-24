/*
 * ═══ components/layout/ArabicFrame.tsx — turns a page into its Arabic version ═══
 *
 *   <ArabicFrame><BlogPage /></ArabicFrame>
 *
 * The page inside is the English one's own component. The frame tells it to
 * speak Arabic (lib/lang-server.ts), lays it out right to left and gives it
 * the Cairo font (app/ar/fonts.ts, .lang-ar in app/globals.css). Only the
 * pages in app/ar import this file, so the font never reaches the others.
 */

import type { ReactNode } from "react";
import { arabicFont } from "@/app/ar/fonts";
import RootClass from "@/components/layout/RootClass";
import { setLang } from "@/lib/lang-server";

export default function ArabicFrame({ children }: { children: ReactNode }) {
  setLang("ar");
  return (
    <div lang="ar" dir="rtl" className={`lang-ar ${arabicFont.variable}`}>
      {/* The search box, the notes … are drawn outside this frame: they get the font from <html> */}
      <RootClass name={arabicFont.variable} />
      {children}
    </div>
  );
}
