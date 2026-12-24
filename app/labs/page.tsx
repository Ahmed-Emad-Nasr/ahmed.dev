/*
 * ═══ app/labs/page.tsx — every home lab  ( URL: /labs ) ═══
 *
 * Each lab with its own animated architecture diagram, how it works in four
 * steps, its toolbox and its links. All the content is in data/labs.ts;
 * one lab is drawn by components/labs/LabSection.tsx.
 *
 *   Section on screen            id               Data
 *   ───────────────────────────  ───────────────  ─────────────────────
 *   Title + jump links           #labs            data/labs.ts (counts)
 *   One section per lab          #lab-<id>        data/labs.ts → LABS
 *
 * The SOC lab used to be on /blog (#lab); old links land here
 * (SECTION_PAGE in lib/routes.ts) and /blog keeps a short list linking here.
 * Every other lab section is in the blue of the role cards (.tone-blue).
 */

import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import SectionHeader from "@/components/ui/SectionHeader";
import CounterChip from "@/components/ui/CounterChip";
import LabSection from "@/components/labs/LabSection";
import { LABS, LAB_TOOL_COUNT } from "@/data/labs";
import { absoluteUrl } from "@/lib/site";
import { pageShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords, withAudience } from "@/lib/seo";
import { LABS_ID, LABS_URL } from "@/lib/page-ids";
import { labInLang } from "@/lib/labs";
import { getLang, getT } from "@/lib/lang-server";

const TITLE = "Ahmed Emad Nasr — Home Labs: SOC, Active Directory, Security Onion, malware analysis";
const DESCRIPTION = withAudience(
  `Ahmed Emad Nasr's ${LABS.length} cybersecurity home labs, each with its architecture diagram: a Wazuh SOC, insider-threat deception with honeytokens, an Active Directory attack and detection lab, Security Onion network monitoring, an isolated malware analysis lab and a vulnerability assessment lab`,
  300,
);

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/labs",
  keywords: pageKeywords(KEYWORDS.labs, KEYWORDS.operations),
  share: pageShareImage("labs", "Ahmed Emad Nasr — home labs"),
});

const STRUCTURED_DATA = jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": LABS_ID,
      url: LABS_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      about: PERSON_REF,
      author: PERSON_REF,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: LABS.length,
        itemListElement: LABS.map((lab, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${LABS_URL}#lab-${lab.id}`,
          name: `${lab.titleA} ${lab.titleB.replace(/\.$/, "")}`,
          description: lab.summary,
        })),
      },
    },
    breadcrumbs([
      ["Ahmed Emad Nasr", absoluteUrl("/")],
      ["Home Labs", LABS_URL],
    ]),
  ],
});

export default function LabsPage() {
  const tr = getT();
  return (
    <PageShell>
      {getLang() === "en" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />}
      <PageEffects />

      <section id="labs" aria-labelledby="labs-title" className="relative px-6 md:px-20 pt-36 md:pt-44 pb-4 overflow-hidden">
        {/* 道場 — the training hall */}
        <div className="max-w-7xl mx-auto relative z-10">
          <SectionHeader
            id="labs-title"
            as="h1"
            eyebrow={tr("Ahmed Emad Nasr // Where it is tested", "أحمد عماد نصر // حيث أختبر كل شيء")}
            japanese="道場"
            titleA={tr("The Home", "المختبرات")}
            titleB={tr("Labs.", "المنزلية.")}
            size="lg"
            description={tr("Private networks I built at home to practise on safely: I attack my own machines the way real attackers do, then make sure my defences see it, stop it and write it up. Every lab is drawn below — the arrows move the way the data flows.", "شبكات خاصة بنيتها في المنزل للتدرب بأمان: أهاجم أجهزتي كما يفعل المهاجمون الحقيقيون، ثم أتأكد أن دفاعاتي ترى الهجوم وتوقفه وتوثقه. كل مختبر مرسوم بالأسفل، والأسهم تتحرك في اتجاه البيانات.")}
            aside={
              <CounterChip
                stats={[
                  { value: String(LABS.length).padStart(2, "0"), label: tr("Labs", "مختبرات") },
                  { value: String(LAB_TOOL_COUNT), label: tr("Tools", "أداة") },
                ]}
              />
            }
          />
          <nav aria-label={tr("On this page", "في هذه الصفحة")} className="-mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-foreground/10 border border-foreground/10">
            {LABS.map(labInLang).map((lab, i) => (
              <a
                key={lab.id}
                href={`#lab-${lab.id}`}
                className="group spotlight flex items-baseline gap-4 bg-background px-5 py-4 hover:bg-surface/60 transition-colors"
              >
                <span className={`font-mono text-[0.625rem] font-bold tabular-nums ${i % 2 ? "text-tertiary" : "text-primary-ink"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-sm font-black uppercase tracking-tight text-foreground">
                  {lab.titleA} {lab.titleB.replace(/\.$/, "")}
                </span>
                <span className="ms-auto text-foreground/40 group-hover:text-primary-ink transition-colors" aria-hidden="true">
                  ↓
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* One section per lab: red and blue in turn */}
      {LABS.map((lab, i) =>
        i % 2 ? (
          <div key={lab.id} className="tone-blue">
            <LabSection lab={lab} />
          </div>
        ) : (
          <LabSection key={lab.id} lab={lab} />
        ),
      )}
    </PageShell>
  );
}
