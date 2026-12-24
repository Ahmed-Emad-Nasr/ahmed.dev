"use client";

/*
 * DetectionLibrary — the custom Wazuh rule pack as a filterable rule
 * console: severity bar per rule (level 0–15), group filters, ATT&CK links.
 *
 * ═══ components/blog/DetectionLibrary.tsx (#detections, blog part of the home page) ═══
 * The rules (id, level, group, tag, text, mitre id) → detectionRules in
 * data/detection-rules.ts; the filter button names → RULE_GROUP_LABEL there.
 * A group button only appears if at least one rule uses that group.
 */

import { useMemo, useState } from "react";
import ShowMore from "@/components/ui/ShowMore";
import Link from "@/components/ui/SiteLink";
import { ArrowUpRight, Radar } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import { PlainNotes } from "@/components/ui/kit";
import CounterChip from "@/components/ui/CounterChip";
import { detectionRules, RULE_GROUP_LABEL } from "@/data/detection-rules";
import FadeIn from "@/components/ui/FadeIn";
import { useLang } from "@/lib/use-lang";

const GROUPS = Object.keys(RULE_GROUP_LABEL).filter((g) => detectionRules.some((r) => r.group === g));
const attackUrl = (id: string) => `https://attack.mitre.org/techniques/${id.replace(".", "/")}/`;

const GROUP_LABEL_AR: Record<string, string> = {
  authentication: "التخمين وتسجيل الدخول",
  malware: "البرمجيات الخبيثة والفدية",
  privilege_escalation: "تصعيد الصلاحيات",
  lateral_movement: "التنقل داخل الشبكة و C2",
  web_attacks: "هجمات الويب",
  exfiltration: "تهريب البيانات",
  defense_evasion: "تفادي الدفاعات",
  linux: "التثبّت على Linux",
  network: "الشبكة",
};

/* Wazuh levels: 12+ is high-importance, 15 the maximum */
const levelTone = (level: number) => (level >= 14 ? "bg-primary" : level >= 12 ? "bg-accent" : level >= 10 ? "bg-tertiary" : "bg-foreground/40");

export default function DetectionLibrary() {
  const { tr, ar } = useLang();
  const [group, setGroup] = useState<string | null>(null);
  const rules = useMemo(() => (group ? detectionRules.filter((r) => r.group === group) : detectionRules), [group]);
  const techniques = useMemo(() => new Set(detectionRules.map((r) => r.mitre.split(".")[0]).filter(Boolean)).size, []);

  return (
    <section id="detections" aria-label={tr("Detection library", "مكتبة قواعد الكشف")} className="relative py-24 md:py-32 px-6 md:px-20 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <SectionHeader
          eyebrow={tr("Detection // My alarm rules", "الكشف // قواعد الإنذار التي كتبتها")}
          japanese="検知"
          titleA={tr("Detection", "مكتبة")}
          titleB={tr("Library.", "الكشف.")}
          description={tr("A detection rule is an alarm: it watches the activity on computers and the network, and rings when it sees something an attacker would do. These are the alarms I wrote myself for Wazuh, an open-source security monitoring system.", "قاعدة الكشف إنذار: تراقب ما يحدث على الأجهزة والشبكة، وتنبّه عندما ترى ما قد يفعله مهاجم. هذه القواعد كتبتها بنفسي لنظام Wazuh، وهو نظام مراقبة أمنية مفتوح المصدر.")}
          aside={
            <CounterChip
              stats={[
                { value: String(detectionRules.length), label: tr("Custom rules", "قاعدة كتبتها") },
                { value: String(techniques), label: tr("Techniques watched", "أسلوبًا مراقبًا") },
              ]}
            />
          }
        />

        <PlainNotes
          title={tr("How to read the list", "كيف تقرأ القائمة")}
          items={[
            { title: tr("Rule", "القاعدة"), text: tr("Each row is one alarm, with its number. The sentence next to it says what makes it ring.", "كل سطر إنذار واحد برقمه، والجملة بجانبه تقول متى ينبّه (مكتوبة بالإنجليزية كما هي في ملف القواعد).") },
            { title: tr("Level", "المستوى"), text: tr("How serious the alarm is, from 0 to 15. Anything from 12 up needs a person to look at it straight away.", "درجة خطورة الإنذار من 0 إلى 15. من 12 فأعلى يجب أن ينظر إليه شخص فورًا.") },
            { title: "ATT&CK", text: tr("The code of the attacker method the rule watches for, from the public MITRE ATT&CK catalogue. Click it to read about the method.", "رمز أسلوب الهجوم الذي تراقبه القاعدة، من دليل MITRE ATT&CK العام. اضغط عليه لتقرأ عن الأسلوب.") },
            { title: "$(…)", text: tr("A blank the system fills in when the alarm rings — the attacker’s address, the user name, the file.", "فراغ يملؤه النظام عند التنبيه: عنوان المهاجم أو اسم المستخدم أو الملف.") },
          ]}
        />

        <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label={tr("Filter rules by family", "تصفية القواعد حسب المجموعة")}>
          {[null, ...GROUPS].map((g) => {
            const active = group === g;
            const n = g ? detectionRules.filter((r) => r.group === g).length : detectionRules.length;
            return (
              <button
                key={g ?? "all"}
                type="button"
                onClick={() => setGroup(g)}
                aria-pressed={active}
                className={`relative overflow-hidden px-3 py-1.5 border font-mono text-[0.5625rem] font-bold uppercase tracking-[0.18em] transition-colors duration-300 ${
                  active ? "border-primary text-white" : "border-foreground/10 text-foreground/60 hover:text-foreground hover:border-foreground/30"
                }`}
              >
                <span className={`absolute inset-0 bg-primary origin-left rtl:origin-right transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${active ? "scale-x-100" : "scale-x-0"}`} aria-hidden="true" />
                <span className="relative">
                  {g ? (ar ? GROUP_LABEL_AR[g] ?? RULE_GROUP_LABEL[g] : RULE_GROUP_LABEL[g]) : tr("All rules", "كل القواعد")} <span className="tabular-nums">{n}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* The console */}
        <div className="border border-foreground/10 bg-surface/60">
          <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-foreground/10">
            <span className="flex items-center gap-3 font-mono text-[0.5625rem] uppercase tracking-[0.3em] text-foreground/60">
              <Radar size={13} className="text-primary-ink radar-spin" aria-hidden="true" /> local_rules.xml
            </span>
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60 tabular-nums">{rules.length} {tr("loaded", "محمّلة")}</span>
          </div>
          <div className="hidden md:grid grid-cols-[5.5rem_7rem_1fr_6.5rem] gap-4 px-5 py-2.5 border-b border-foreground/5 font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">
            <span>{tr("Rule", "القاعدة")}</span>
            <span>{tr("Level", "المستوى")}</span>
            <span>{tr("What makes it ring", "متى تنبّه")}</span>
            <span>ATT&amp;CK</span>
          </div>
          {/* The first ten rules, then "Show more"; key={group}: a new filter starts again from ten */}
          <ShowMore as="ul" key={group ?? "all"} first={10} label={tr("Show more rules", "عرض قواعد أكثر")} buttonClassName="py-6 border-t border-foreground/5" className="divide-y divide-foreground/5">
            {rules.map((r, i) => (
              <li
                key={r.id}
                className="grid grid-cols-[5.5rem_1fr] md:grid-cols-[5.5rem_7rem_1fr_6.5rem] items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-foreground/[0.03] transition-colors"
                style={{ animationDelay: `${Math.min(i, 14) * 24}ms` }}
              >
                <span className="font-mono text-xs font-bold text-foreground/80 tabular-nums">{r.id}</span>
                <span className="flex items-center gap-2 md:order-none order-3">
                  <span className="relative h-1.5 w-14 bg-foreground/10 overflow-hidden" aria-hidden="true">
                    <span className={`absolute inset-y-0 start-0 ${levelTone(r.level)}`} style={{ width: `${(r.level / 15) * 100}%` }} />
                  </span>
                  <span className="font-mono text-[0.625rem] text-foreground/60 tabular-nums">L{r.level}</span>
                </span>
                <span dir="ltr" className="col-span-2 md:col-span-1 min-w-0 text-sm text-foreground/80 leading-snug rtl:text-end">
                  <span className="me-2 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.15em] text-primary-ink">[{r.tag}]</span>
                  {r.text}
                </span>
                {r.mitre ? (
                  <a href={attackUrl(r.mitre)} target="_blank" rel="noopener noreferrer" className="font-mono text-[0.625rem] font-bold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent w-fit">
                    {r.mitre}
                  </a>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ShowMore>
        </div>

        <FadeIn y={12} duration={0.5} className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">
            {tr("Technical readers: the complete rule file is in the report", "للقارئ التقني: ملف القواعد كاملًا في التقرير")}
          </p>
          <Link
            href="/blog/3omda-custom-detection-rules"
            className="group inline-flex items-center gap-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.2em] text-primary-ink"
          >
            {tr("View the full rule file", "عرض ملف القواعد كاملًا")} <ArrowUpRight size={13} className="transition-transform duration-300 group-hover:translate-x-[1.7px] group-hover:-translate-y-[1.7px]" />
          </Link>
        </FadeIn>
      </div>
    </section>
  );
}
