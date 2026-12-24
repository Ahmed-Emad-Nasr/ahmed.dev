/*
 * ═══ lib/labs.ts — a lab of data/labs.ts in the page's language (server) ═══
 * On an Arabic page its title is `titleAr`: the two lines read the other way
 * round there ("مختبر SOC / على Wazuh"), so they are not translated one by one.
 */

import { getLang, localized } from "@/lib/lang-server";
import type { Lab } from "@/data/labs";

export function labInLang(lab: Lab): Lab {
  const words = localized(lab);
  const title = getLang() === "ar" ? lab.titleAr : undefined;
  return title ? { ...words, titleA: title[0], titleB: title[1] } : words;
}
