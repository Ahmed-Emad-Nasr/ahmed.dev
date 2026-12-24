"use client";

/* The keyboard shortcuts sheet ("?"), loaded on first use

   ═══ components/layout/ShortcutsHelp.tsx ═══
   This is only the help text — the shortcuts themselves are handled in
   components/layout/KeyboardShortcuts.tsx. When you add a shortcut there,
   add a line to GROUPS here: keys = the key caps shown, label = what it does,
   in English and Arabic. */

import { useEffect, useRef, useState } from "react";
import { setSingleKeyShortcuts, singleKeyShortcutsOn } from "@/lib/shortcut-prefs";
import { lockScroll } from "@/lib/scroll";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { Keyboard } from "lucide-react";
import { useLang } from "@/lib/use-lang";

type Words = readonly [en: string, ar: string];
const GROUPS: { title: Words; items: { keys: string[]; label: Words }[] }[] = [
  {
    title: ["General", "عام"],
    items: [
      { keys: ["Ctrl", "K"], label: ["Search the whole site", "البحث في الموقع كله"] },
      { keys: ["/"], label: ["Search the whole site (one key)", "البحث في الموقع كله (زر واحد)"] },
      { keys: ["?"], label: ["Show this list", "عرض هذه القائمة"] },
      { keys: ["Esc"], label: ["Close any open window", "إغلاق أي نافذة مفتوحة"] },
    ],
  },
  {
    title: ["Go to", "انتقل إلى"],
    items: [
      { keys: ["g", "h"], label: ["Home", "الرئيسية"] },
      { keys: ["g", "w"], label: ["Projects", "المشاريع"] },
      { keys: ["g", "e"], label: ["Experience", "الخبرات"] },
      { keys: ["g", "l"], label: ["Teaching", "التدريس"] },
      { keys: ["g", "p"], label: ["Training platforms", "منصات التدريب"] },
      { keys: ["g", "c"], label: ["All certificates", "كل الشهادات"] },
      { keys: ["g", "a"], label: ["Attack techniques covered", "أساليب الهجوم المغطاة"] },
      { keys: ["g", "b"], label: ["Case library", "مكتبة القضايا"] },
      { keys: ["g", "t"], label: ["Back to top", "أعلى الصفحة"] },
    ],
  },
  {
    title: ["Hidden", "مخفي"],
    items: [{ keys: ["type", "3omda"], label: ["…try it", "…جرّبها"] }],
  },
];

export default function ShortcutsHelp({ onClose }: { onClose: () => void }) {
  const { tr, ar } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [singleKeys, setSingleKeys] = useState(singleKeyShortcutsOn);
  useFocusTrap([dialogRef], true);

  useEffect(() => {
    closeRef.current?.focus();
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      {...(ar ? { lang: "ar", dir: "rtl" } : {})}
      className={`${ar ? "lang-ar " : ""}ui-fade-in fixed inset-0 z-[300] flex items-start justify-center bg-background/85 px-4 pt-[14vh]`}
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={tr("Keyboard shortcuts", "اختصارات لوحة المفاتيح")}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ui-pop-in w-full max-w-xl max-h-[72vh] overflow-y-auto border border-foreground/10 bg-surface"
      >
        <div className="flex items-center gap-3 border-b border-foreground/10 px-4 py-4">
          <Keyboard size={16} className="shrink-0 text-primary-ink" />
          <h2 className="flex-1 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.35em] text-foreground">
            {tr("Keyboard shortcuts", "اختصارات لوحة المفاتيح")}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="shrink-0 border border-foreground/15 px-1.5 py-0.5 font-mono text-[0.625rem] text-foreground/60 transition-colors hover:border-primary hover:text-primary-ink"
          >
            ESC
          </button>
        </div>

        <div className="grid gap-6 p-5">
          {GROUPS.map((group) => (
            <section key={group.title[0]}>
              <h3 className="mb-3 font-mono text-[0.5625rem] uppercase tracking-[0.3em] text-foreground/60">
                {tr(...group.title)}
              </h3>
              <ul className="grid gap-1">
                {group.items.map((item) => (
                  <li key={item.label[0]} className="flex items-center gap-4 px-2 py-1.5">
                    <span dir="ltr" className="flex min-w-[110px] shrink-0 gap-1.5 rtl:justify-end">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="border border-foreground/15 bg-foreground/[0.03] px-1.5 py-0.5 font-mono text-[0.625rem] text-accent"
                        >
                          {key}
                        </kbd>
                      ))}
                    </span>
                    <span className="text-sm text-foreground/70">{tr(...item.label)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {/* WCAG 2.1.4: every shortcut above but Ctrl+K and Esc is one key */}
          <div className="flex flex-wrap items-center gap-3 border-t border-foreground/10 pt-4">
            <p className="flex-1 text-xs text-foreground/60">
              {tr("Single-key shortcuts are", "اختصارات الزر الواحد")} <strong className="text-foreground/80">{singleKeys ? tr("on", "تعمل") : tr("off", "متوقفة")}</strong>.
              {" "}{tr("Ctrl+K and Esc always work.", "أما Ctrl+K و Esc فيعملان دائمًا.")}
            </p>
            <button
              type="button"
              onClick={() => {
                setSingleKeyShortcuts(!singleKeys);
                setSingleKeys(!singleKeys);
              }}
              className="border border-foreground/15 px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-foreground/70 transition-colors hover:border-primary hover:text-primary-ink"
            >
              {singleKeys ? tr("Turn off", "إيقاف") : tr("Turn on", "تشغيل")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
