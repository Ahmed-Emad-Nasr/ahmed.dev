/*
 * ═══ app/sadaqa/page.tsx — صدقة جارية: remembrances and duas  ( URL: /sadaqa ) ═══
 *
 * Morning and evening remembrances, after prayer, sleep, waking, tasbih and
 * istighfar, duas from the Quran and of the prophets, and the whole of
 * Hisn al-Muslim — each with a counter. In Arabic, right to left.
 *
 * Every text of the eight sections is in the HTML (readable and searchable
 * without script); the other chapters of Hisn al-Muslim are listed by title
 * and their texts fetched the first time one is opened (/sadaqa-hisn.json).
 * One small script (components/sadaqa/SadaqaControls.tsx) adds the tabs, the
 * counters, copy, the chapter search and that loading. The texts and where each comes
 * from: data/sadaqa-adhkar.ts.
 *
 * Kept apart from the portfolio on purpose: not in the navbar (the footer
 * and the remembrance card link here) and none of the work keywords.
 */

import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import SectionHeader from "@/components/ui/SectionHeader";
import DhikrCard from "@/components/sadaqa/DhikrCard";
import SadaqaControls from "@/components/sadaqa/SadaqaControls";
import { HISN_CHAPTERS, SADAQA_SECTIONS } from "@/data/sadaqa-adhkar";
import { OG_IMAGE, absoluteUrl } from "@/lib/site";
import { WEBSITE_ID, breadcrumbs, jsonLd } from "@/lib/seo";
import { arabicFont } from "@/app/ar/fonts";

const URL = absoluteUrl("/sadaqa");
const TITLE = "صدقة جارية — أذكار الصباح والمساء وحصن المسلم كاملًا بعدّاد";
const DESCRIPTION =
  "أذكار الصباح والمساء، وأذكار بعد الصلاة والنوم والاستيقاظ، والتسبيح والاستغفار، وأدعية من القرآن الكريم وأدعية الأنبياء، وكتاب حصن المسلم كاملًا — مع الفضل والمصدر وعدّاد لكل ذكر.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "أذكار الصباح",
    "أذكار المساء",
    "أذكار الصباح والمساء مكتوبة",
    "أذكار بعد الصلاة",
    "أذكار النوم",
    "أذكار الاستيقاظ",
    "حصن المسلم",
    "أدعية من القرآن",
    "أدعية الأنبياء",
    "تسبيح واستغفار",
    "صدقة جارية",
    "عداد أذكار",
  ],
  alternates: { canonical: "/sadaqa" },
  /* The site's share card (this page's openGraph replaces the site-wide one, image included) */
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", siteName: "Ahmed Emad Nasr", locale: "ar_EG", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
};

const STRUCTURED_DATA = jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${URL}#sadaqa`,
      url: URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "ar",
      isPartOf: { "@id": WEBSITE_ID },
      isAccessibleForFree: true,
    },
    breadcrumbs([
      ["أحمد عماد نصر", absoluteUrl("/")],
      ["صدقة جارية", URL],
    ]),
  ],
});

const TOTAL = SADAQA_SECTIONS.reduce((n, s) => n + s.items.length, 0) + HISN_CHAPTERS.reduce((n, c) => n + c.items.length, 0);

const TAB_CLASS =
  "shrink-0 inline-flex min-h-10 items-center gap-2 border border-foreground/10 px-4 text-sm text-foreground/70 transition-colors hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-foreground";

export default function SadaqaPage() {
  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
      <PageEffects />

      <div id="sadaqa" lang="ar" dir="rtl" className={`lang-ar ${arabicFont.variable} pt-28 md:pt-32 pb-24`}>
        <section aria-labelledby="sadaqa-title" className="relative px-6 md:px-20 pt-8">
          <div className="max-w-5xl mx-auto">
            <SectionHeader
              id="sadaqa-title"
              as="h1"
              eyebrow="صدقة جارية // أذكار وأدعية"
              titleA="صدقة"
              titleB="جارية."
              size="lg"
              description={`أذكار الصباح والمساء، وبعد الصلاة، والنوم والاستيقاظ، والتسبيح والاستغفار، وأدعية من القرآن الكريم، وكتاب «حصن المسلم» كاملًا — ${TOTAL} ذكرًا ودعاءً، مع الفضل والمصدر وعدّاد لكل ذكر.`}
            />
            {/* The intention */}
            <div className="-mt-6 mb-10 border border-accent/30 bg-accent/5 p-5 md:p-6">
              <p className="font-ayah text-lg md:text-xl leading-[2] text-foreground">
                اللَّهُمَّ اجْعَلْ هَذَا الْعَمَلَ خَالِصًا لِوَجْهِكَ الْكَرِيمِ، وَصَدَقَةً جَارِيَةً، وَانْفَعْ بِهِ كُلَّ مَنْ يَقْرَؤُهُ.
              </p>
              <p className="mt-3 text-sm text-foreground/65 leading-relaxed">
                اقرأ وشارك الصفحة مع من تحب، ولا تنسَ صاحبها من دعائك بظهر الغيب. العدّاد يحفظ ما قرأته اليوم على جهازك، ويبدأ من جديد كل يوم.
              </p>
            </div>
          </div>
        </section>

        {/* The sections — the tabs stay under the navbar while scrolling */}
        <nav
          data-tabs=""
          aria-label="الأقسام"
          className="sticky top-[76px] md:top-[92px] z-30 border-y border-foreground/10 bg-background/95 px-6 md:px-20 py-3 scroll-mt-[92px]"
        >
          <div className="max-w-5xl mx-auto flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {SADAQA_SECTIONS.map((s) => (
              <a key={s.id} href={`#adhkar-${s.id}`} data-tab={s.id} className={TAB_CLASS}>
                {s.title}
                <span data-progress={s.id} className="font-mono text-[0.625rem] tabular-nums text-foreground/45" />
              </a>
            ))}
            <a href="#adhkar-hisn" data-tab="hisn" className={TAB_CLASS}>
              حصن المسلم كاملًا
            </a>
          </div>
        </nav>

        <div className="px-6 md:px-20">
          <div className="max-w-5xl mx-auto">
            {SADAQA_SECTIONS.map((s) => (
              <section key={s.id} id={`adhkar-${s.id}`} data-adhkar-section={s.id} aria-labelledby={`adhkar-${s.id}-title`} className="pt-10 scroll-mt-40">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 id={`adhkar-${s.id}-title`} className="font-display text-2xl md:text-3xl font-black text-foreground">
                      {s.title}
                    </h2>
                    <p className="mt-1 text-sm text-foreground/60">{s.hint}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-foreground/60">
                    <span>
                      قرأت <span data-progress={s.id} className="font-mono tabular-nums" />
                    </span>
                    <button type="button" data-reset="" className="inline-flex min-h-8 items-center border border-foreground/15 px-3 transition-colors hover:border-primary hover:text-foreground">
                      ابدأ من جديد
                    </button>
                  </div>
                </div>
                <div className="grid gap-4">
                  {s.items.map((d, i) => (
                    <DhikrCard key={i} id={`${s.id}-${i + 1}`} dhikr={d} />
                  ))}
                </div>
              </section>
            ))}

            {/* The whole of Hisn al-Muslim, chapter by chapter */}
            <section id="adhkar-hisn" data-adhkar-section="hisn" aria-labelledby="adhkar-hisn-title" className="pt-10 scroll-mt-40">
              <div className="mb-6">
                <h2 id="adhkar-hisn-title" className="font-display text-2xl md:text-3xl font-black text-foreground">
                  حصن المسلم كاملًا
                </h2>
                <p className="mt-1 text-sm text-foreground/60">
                  باقي أبواب الكتاب ({HISN_CHAPTERS.length} بابًا): الوضوء، والمسجد، والسفر، والطعام، والكرب، والمريض، وغيرها. افتح الباب الذي تريده.
                </p>
                <input
                  type="search"
                  data-hisn-filter=""
                  placeholder="ابحث عن باب… (مثلًا: السفر، الكرب، المطر)"
                  aria-label="ابحث في أبواب حصن المسلم"
                  className="mt-4 w-full border border-foreground/15 bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-foreground/40"
                />
              </div>
              <div className="grid gap-2">
                {HISN_CHAPTERS.map((c, ci) => (
                  <details key={ci} data-chapter={c.title} className="group border border-foreground/10 bg-surface/20">
                    <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-5 py-3 text-foreground">
                      <span className="font-display font-bold">{c.title}</span>
                      <span className="font-mono text-[0.625rem] text-foreground/45">{c.items.length}</span>
                    </summary>
                    {/* Filled the first time it is opened (SadaqaControls.tsx ← /sadaqa-hisn.json) */}
                    <div data-chapter-body={ci} className="grid gap-3 px-3 pb-3 md:px-4 md:pb-4">
                      <p className="px-2 py-3 text-sm text-foreground/50">جارٍ التحميل…</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <footer className="mt-16 border-t border-foreground/10 pt-6 text-xs leading-relaxed text-foreground/55">
              <p>
                النصوص من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني رحمه الله، والآيات بالرسم الإملائي، وأرقام الآيات مأخوذة من المصحف.
                إن وجدت خطأً في أي نص فأرسل لي من{" "}
                <Link prefetch={false} href="/#contact" className="underline hover:text-primary-ink">
                  صفحة التواصل
                </Link>
                ، جزاك الله خيرًا.
              </p>
            </footer>
          </div>
        </div>
      </div>
      <SadaqaControls />
    </PageShell>
  );
}
