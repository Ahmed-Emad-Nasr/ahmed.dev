/*
 * ═══ lib/lang-server.ts — the language of the page being built (SERVER) ═══
 *
 * An Arabic page (app/ar/**) wraps the English page's component in
 * <ArabicFrame>, which calls setLang("ar") before anything inside is drawn.
 * Every Server Component under it then reads the language from here instead
 * of having it handed down through each component's props.
 *
 * cache() gives every page render its own copy, so pages built at the same
 * time never mix. Client components use lib/use-lang.ts instead.
 */

import { cache } from "react";
import { arabic } from "@/lib/arabic";
import { translator, type Lang } from "@/lib/i18n";

const page = cache((): { lang: Lang } => ({ lang: "en" }));

export const setLang = (lang: Lang): void => {
  page().lang = lang;
};
export const getLang = (): Lang => page().lang;
/** const tr = getT();  tr("English", "العربية") */
export const getT = () => translator(getLang());
/** Data in the page's language: every sentence that data/ar/*.json knows */
export const localized = <V>(data: V): V => (getLang() === "ar" ? arabic(data) : data);
