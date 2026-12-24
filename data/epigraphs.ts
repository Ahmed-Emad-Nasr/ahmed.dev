/*
 * ═══ data/epigraphs.ts — the Japanese line + the verse above the contact form and the donations card ═══
 *
 * Drawn by components/ui/Epigraph.tsx. One entry per card:
 *   CONTACT_EPIGRAPH   → above "Write to me"
 *   DONATIONS_EPIGRAPH → above "Donations" (inside components/layout/DonationsCard.tsx)
 *
 * The verses are whole ayahs, written as in the mushaf (checked against
 * quran.com / surahquran.com); the Arabic is never cut. The English lines are
 * plain meanings, not an official translation.
 * The Japanese lines are two well-known sayings (readings checked against
 * published dictionaries and articles).
 */

export type Epigraph = {
  /** The Japanese line, as written */
  japanese: string;
  /** Its reading in Latin letters */
  romaji: string;
  /** What it means, one short line */
  meaning: string;
  /** The same in Arabic, for the /ar pages */
  meaningAr: string;
  /** The ayah, complete, with its tashkeel */
  ayah: string;
  /** Surah and number in Arabic, shown as the hover title: "الرحمن: 4" */
  ayahSource: string;
  /** Surah and number in Latin letters: "Ar-Rahman 55:4" */
  ayahRef: string;
  /** What the ayah means, one short line */
  ayahMeaning: string;
};

/* 一期一会 — "one time, one meeting": treasure every encounter.
   55:4 — "He taught him clear expression." */
export const CONTACT_EPIGRAPH: Epigraph = {
  japanese: "一期一会",
  romaji: "Ichi-go ichi-e",
  meaning: "Treasure every meeting: it will not come again.",
  meaningAr: "قدّر كل لقاء، فلن يتكرر مرة أخرى.",
  ayah: "عَلَّمَهُ الْبَيَانَ",
  ayahSource: "الرحمن: 4",
  ayahRef: "Ar-Rahman 55:4",
  ayahMeaning: "He taught him clear expression.",
};

/* 情けは人の為ならず — kindness shown to others comes back to you.
   55:60 — "Is the reward of good anything but good?" */
export const DONATIONS_EPIGRAPH: Epigraph = {
  japanese: "情けは人の為ならず",
  romaji: "Nasake wa hito no tame narazu",
  meaning: "Kindness shown to others comes back to you.",
  meaningAr: "الخير الذي تقدمه لغيرك يعود إليك.",
  ayah: "هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ",
  ayahSource: "الرحمن: 60",
  ayahRef: "Ar-Rahman 55:60",
  ayahMeaning: "Is the reward of good anything but good?",
};
