/*
 * ═══ components/ui/Epigraph.tsx — a Japanese saying and an ayah, side by side ═══
 *
 * Sits just above a card (the contact form, the donations). Left: the
 * Japanese line in the brush face, its reading and its meaning. Right: the
 * complete ayah, right to left (components/ui/Ayah.tsx), with its surah
 * number and meaning. They stack on a phone. The words are in
 * data/epigraphs.ts.
 */

import { BookOpen, Flower2 } from "lucide-react";
import Ayah from "@/components/ui/Ayah";
import type { Epigraph as EpigraphData } from "@/data/epigraphs";
import { useLang } from "@/lib/use-lang";

const label = "flex items-center gap-2 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.3em] text-foreground/60";

export default function Epigraph({ data }: { data: EpigraphData }) {
  const { tr, ar } = useLang();
  return (
    <figure className="relative m-0 overflow-hidden border border-foreground/10 border-s-2 border-s-primary bg-foreground/[0.02]">
      <div className="grid grid-cols-1 divide-y divide-foreground/10 md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* Japanese */}
        <div className="px-6 py-5">
          <p className={label}>
            <Flower2 size={13} className="text-primary-ink" aria-hidden="true" /> {tr("Japanese saying", "حكمة يابانية")}
          </p>
          <p lang="ja" className="brush-jp mt-3 text-3xl leading-tight text-foreground md:text-4xl">
            {data.japanese}
          </p>
          <p className="mt-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.2em] text-primary-ink">{data.romaji}</p>
          <p className="mt-1 font-mono text-[0.6875rem] leading-relaxed tracking-wider text-foreground/60">{tr(data.meaning, data.meaningAr)}</p>
        </div>

        {/* The ayah */}
        <div className="px-6 py-5">
          <p className={label}>
            <BookOpen size={13} className="text-primary-ink" aria-hidden="true" /> {tr("Quran ·", "القرآن الكريم ·")} {tr(data.ayahRef, data.ayahSource)}
          </p>
          <Ayah as="p" source={data.ayahSource} className="mt-3 text-2xl leading-loose text-foreground md:text-3xl">
            {data.ayah}
          </Ayah>
          {/* The meaning line is for readers who do not read Arabic */}
          {!ar && <p className="mt-1 font-mono text-[0.6875rem] leading-relaxed tracking-wider text-foreground/60">{data.ayahMeaning}</p>}
        </div>
      </div>
    </figure>
  );
}
