"use client";

/*
 * ═══ lib/use-lang.ts — the page's language in a CLIENT component ═══
 *   const { tr, ar, path } = useLang();
 *   tr("Copy", "نسخ")  ·  ar → true on /ar pages  ·  path("/blog") → "/ar/blog"
 *   <p {...en(text)}> → an English sentence on an Arabic page reads left to right
 *
 * The address says the language. LangLock fixes it instead: the 404 page is
 * one English file that GitHub Pages shows at ANY address, /ar/… included.
 */

import { createContext, createElement, useContext, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { langOf, localPath, stillEnglish, translator, type Lang } from "@/lib/i18n";

const Locked = createContext<Lang | null>(null);
export const LangLock = ({ lang, children }: { lang: Lang; children: ReactNode }) => createElement(Locked, { value: lang }, children);

export function useLang() {
  const pathname = usePathname();
  const lang = useContext(Locked) ?? langOf(pathname);
  return useMemo(() => ({ lang, ar: lang === "ar", tr: translator(lang), path: (href: string) => localPath(lang, href), en: (text: string) => stillEnglish(lang, text) }), [lang]);
}
