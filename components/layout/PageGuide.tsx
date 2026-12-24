"use client";

/*
 * ═══ components/layout/PageGuide.tsx — the "what's on this page" note ═══
 *
 * A small note a moment after a page opens — after its loader has lifted —
 * saying what the page holds (data/page-guides.ts). On every page that has
 * an entry, on phones too. On a computer it also points at Ctrl+K.
 *
 * A visitor whose browser is in Arabic gets, once, the offer to read the page
 * in Arabic instead (ARABIC_OFFER), with a button to it.
 *
 * Shown once per kind of page per browser (localStorage "guide:<id>"), and
 * closes by itself after 10 s, with the × or with Escape. To see them again
 * while testing: DevTools → Application → Local Storage → delete "guide:…".
 * Loaded after the page is idle (PageGuideMount.tsx), so it never slows it.
 */

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Compass, X } from "lucide-react";
import Link from "next/link";
import { ARABIC_OFFER, guideFor, type PageGuide as Guide } from "@/data/page-guides";
import { langOf, twinPath } from "@/lib/i18n";
import { whenIntroDone } from "@/lib/intro";

/* How long after the loader lifts it appears, and how long it stays */
const SHOW_AFTER = 1800;
const STAY = 10000;

const seen = (id: string) => {
  try {
    return localStorage.getItem(`guide:${id}`) !== null;
  } catch {
    return true; // storage blocked: better never than every time
  }
};
const readsArabic = () => navigator.languages.some((l) => l.toLowerCase().startsWith("ar"));

export default function PageGuide() {
  const pathname = usePathname();
  const arabicPage = langOf(pathname) === "en" ? twinPath(pathname) : null;
  /* Client-only component (ssr: false), so the browser can be asked at once */
  const [offer, setOffer] = useState(() => readsArabic() && !seen(ARABIC_OFFER.id));
  const offering = offer && arabicPage !== null;
  const guide: Guide | undefined = useMemo(() => (offering ? ARABIC_OFFER : guideFor(pathname)), [pathname, offering]);
  /* The page the note is open on — a new page closes it by itself */
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = guide !== undefined && openOn === pathname;
  const setOpen = (v: boolean) => setOpenOn(v ? pathname : null);
  const [keyboard] = useState(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  const [mac] = useState(() => /Mac|iPhone|iPad/.test(navigator.platform));

  /* A new page: wait for its loader, then show its note once */
  useEffect(() => {
    const g = guide;
    if (!g) return;
    /* "guide:all" switches every note off (the audit scripts set it) */
    if (seen(g.id) || seen("all")) return;
    let timer = 0;
    const cancel = whenIntroDone(() => {
      timer = window.setTimeout(() => {
        setOpenOn(pathname);
        try {
          localStorage.setItem(`guide:${g.id}`, "1");
        } catch {
          /* ignore */
        }
      }, SHOW_AFTER);
    });
    return () => {
      cancel();
      window.clearTimeout(timer);
    };
  }, [guide, pathname]);

  /* Open: close by itself, or on Escape */
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setOpenOn(null), STAY);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!guide) return null;
  const ar = guide.ar;

  return (
    <div
      role="status"
      /* DhikrToast waits while this note is open */
      data-page-guide
      data-open={open}
      /* Out of the tab order and the accessibility tree while hidden */
      inert={!open}
      lang={ar ? "ar" : "en"}
      dir={ar ? "rtl" : "ltr"}
      className={`fixed bottom-4 inset-x-4 md:bottom-6 md:inset-x-auto ${ar ? "md:end-6" : "md:start-6"} z-[85] md:max-w-sm flex items-start gap-4 border border-foreground/10 bg-surface/95 px-5 py-4 transition duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 pointer-events-none"
      } ${ar ? "lang-ar" : ""}`}
    >
      <span
        className="absolute top-0 start-0 h-[2px] w-full origin-left rtl:origin-right bg-primary guide-timer"
        data-on={open}
        aria-hidden="true"
      />
      <Compass size={16} className="mt-0.5 text-primary-ink shrink-0" aria-hidden="true" />
      <div className="min-w-0 text-sm leading-relaxed">
        <p className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.25em] text-primary-ink">{guide.title}</p>
        <p className="mt-1.5 text-foreground/80">{guide.text}</p>
        {offering && (
          <Link
            href={arabicPage}
            onClick={() => {
              setOpen(false);
              setOffer(false);
            }}
            className="mt-3 inline-flex border border-primary/40 bg-primary/10 px-4 py-2 font-bold text-primary-ink hover:bg-primary hover:text-white transition-colors"
          >
            اقرأها بالعربية
          </Link>
        )}
        {keyboard && !ar && (
          <p className="mt-2 text-foreground/60">
            <kbd className="px-1.5 py-0.5 border border-foreground/20 font-mono text-xs">{mac ? "⌘" : "Ctrl"} K</kbd> searches the
            whole site.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="-m-1 p-1 text-foreground/60 hover:text-foreground"
        aria-label={ar ? "إغلاق" : "Dismiss"}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
