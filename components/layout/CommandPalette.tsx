"use client";

/*
 * ═══ components/layout/CommandPalette.tsx — the Ctrl/⌘+K COMMAND PALETTE ═══
 *
 * A search box + list of commands: jump to sections, open pages, switch
 * theme, copy e-mail, download CV (PDF), social links, the terminal, plus every
 * case report and certificate once you start typing. Arrow keys move,
 * Enter runs, Esc closes. Loaded only on first use (PaletteMount.tsx).
 *
 * HOW TO ADD A COMMAND: add an object to the `commands` array (inside the
 * useMemo) — copy a line like the "Contact" one:
 *   { id: "unique-id", group: "Go to", label: "Text shown", icon: SomeIcon,
 *     run: () => go("#section-id") }
 *   • group → the heading it's listed under ("Go to", "Pages", "Actions"…)
 *   • go("#id")    → jump to a section (works from any page)
 *   • visit("/x")  → open another page
 *   • hint         → optional grey text on the right
 * Cases come from /palette-index.json (built from data/cases.ts), the
 * /journey pages from /journey-index.json (data/journey-index.ts), and
 * certificates from data/certificates.ts — no need to add those by hand.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePresence } from "@/lib/use-presence";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import {
  MessageSquareQuote,
  Wrench,
  Route,
  Home,
  Briefcase,
  Code2,
  Coffee,
  Palette,
  Mail,
  Sun,
  Moon,
  Copy,
  Check,
  Download,
  MessageCircle,
  Gauge,
  ChevronRight,
  Search,
  FileText,
  FolderSearch,
  SquareTerminal,
  Keyboard,
  PlayCircle,
  Crosshair,
  GraduationCap,
  Trophy,
  Award,
  KeyboardOff,
  BriefcaseBusiness,
} from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { PROFILE } from "@/data/profile";
import { certificatePagePath } from "@/data/certificate-paths";
import { loadPaletteIndex } from "@/lib/palette-index";
import type { PaletteIndex } from "@/lib/library-data";
import { matches, searchKey } from "@/lib/search";
import { normalizePublicHref } from "@/lib/shared";
import { goToSection } from "@/lib/perf/jump";
import { lockScroll } from "@/lib/scroll";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { useThemeFx } from "@/components/layout/ThemeFxProvider";
import { FX_DURATIONS, getFxDuration, setFxDuration } from "@/lib/fx";
import { SHORTCUTS_EVENT, setSingleKeyShortcuts, singleKeyShortcutsOn } from "@/lib/shortcut-prefs";
import { localPath } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";

/* One row in the palette */
interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  /** More words the search box finds it by, not shown */
  words?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  run: () => void | Promise<void>;
}

/* Cases and certificates to search, fetched from /palette-index.json when
   the palette first opens (lib/palette-index.ts) */
/* The /journey pages, fetched from /journey-index.json the same way */
type JourneyIndexEntry = { slug: string; title: string; kind: string };

/* Loaded on demand by PaletteMount, so it starts open */
export default function CommandPalette() {
  const { tr, lang, ar } = useLang();
  const [open, setOpen] = useState(true);
  const [cases, setCases] = useState<PaletteIndex["cases"]>([]);
  const [certs, setCerts] = useState<PaletteIndex["certs"]>([]);
  const [journey, setJourney] = useState<readonly JourneyIndexEntry[]>([]);
  useEffect(() => {
    let alive = true;
    void loadPaletteIndex(lang).then((index) => {
      if (!alive) return;
      setCases(index.cases);
      setCerts(index.certs);
    });
    fetch(normalizePublicHref(lang === "ar" ? "/ar/journey-index.json" : "/journey-index.json"))
      .then((r) => (r.ok ? r.json() : []))
      .then((list: JourneyIndexEntry[]) => alive && setJourney(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [lang]);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [fxDuration, setFxDurationState] = useState(getFxDuration);
  const [singleKeys, setSingleKeys] = useState(singleKeyShortcutsOn);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap([dialogRef], open);
  const { resolvedTheme } = useTheme();
  const { transitionTo } = useThemeFx();
  const router = useRouter();
  const pathname = usePathname() || "/";

  /* Opening always starts fresh: empty search, first item, current speed */
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  const show = useCallback(() => {
    setQuery("");
    setIndex(0);
    setCopied(false);
    setFxDurationState(getFxDuration());
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (openRef.current) setOpen(false);
        else show();
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onExternal = () => show();
    window.addEventListener("keydown", onKey);
    window.addEventListener("sensei:palette", onExternal);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("sensei:palette", onExternal);
    };
  }, [show]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  /* The page behind stands still while the palette is open */
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [open]);

  useEffect(() => {
    const onFx = (e: Event) =>
      setFxDurationState((e as CustomEvent<number>).detail);
    const onKeys = (e: Event) => setSingleKeys((e as CustomEvent<boolean>).detail);
    window.addEventListener("sensei-fx-duration", onFx);
    window.addEventListener(SHORTCUTS_EVENT, onKeys);
    return () => {
      window.removeEventListener("sensei-fx-duration", onFx);
      window.removeEventListener(SHORTCUTS_EVENT, onKeys);
    };
  }, []);

  /* Jump to a section on this page, or open the page that holds it
     (lib/routes.ts). Filters ride along: go("?q=x#cases"). */
  const go = useCallback(
    (hash: string) => {
      setOpen(false);
      goToSection(hash, pathname, router.push);
    },
    [pathname, router]
  );

  const visit = useCallback(
    (path: string) => {
      setOpen(false);
      router.push(localPath(lang, path));
    },
    [router, lang]
  );

  /* ═══ The fixed commands — add / edit / remove entries here ═══ */
  const commands: Command[] = useMemo(() => {
    const c = PROFILE.contact;
    const isDark = resolvedTheme === "dark";
    return [
      { id: "home", group: tr("Go to", "انتقل إلى"), label: tr("Home", "الرئيسية"), icon: Home, run: () => go("#home") },
      { id: "services", group: tr("Go to", "انتقل إلى"), label: tr("Services — what I do", "الخدمات: ماذا أقدّم"), icon: Briefcase, run: () => go("#services") },
      { id: "work", group: tr("Go to", "انتقل إلى"), label: tr("Selected work", "أعمال مختارة"), icon: Code2, run: () => go("#work") },
      { id: "lab", group: tr("Go to", "انتقل إلى"), label: tr("Home labs — SOC, Active Directory, Security Onion, malware", "المختبرات المنزلية: SOC و Active Directory و Security Onion والبرمجيات الخبيثة"), icon: Code2, run: () => visit("/labs") },
      { id: "tools", group: tr("Go to", "انتقل إلى"), label: tr("Tools of the trade", "أدوات العمل"), icon: Wrench, run: () => go("#tools") },
      { id: "experience", group: tr("Go to", "انتقل إلى"), label: tr("Experience", "الخبرات"), icon: Briefcase, run: () => go("#experience") },
      { id: "journey", group: tr("Go to", "انتقل إلى"), label: tr("The journey — path, platforms, recommendations, the track", "المسيرة: الطريق والمنصات والتوصيات والمضمار"), icon: Route, run: () => visit("/journey") },
      { id: "path", group: tr("Go to", "انتقل إلى"), label: tr("The path — year by year", "الطريق سنة بسنة"), icon: Route, run: () => go("#path") },
      { id: "teaching", group: tr("Go to", "انتقل إلى"), label: tr("Teaching — the course & student feedback", "التدريس: الدورة وآراء الطلاب"), icon: GraduationCap, run: () => visit("/teaching") },
      { id: "testimonials", group: tr("Go to", "انتقل إلى"), label: tr("Recommendations", "التوصيات"), icon: MessageSquareQuote, run: () => go("#testimonials") },
      { id: "student-feedback", group: tr("Go to", "انتقل إلى"), label: tr("Student feedback", "آراء الطلاب"), icon: MessageSquareQuote, run: () => go("#student-feedback") },
      { id: "platforms", group: tr("Go to", "انتقل إلى"), label: tr("Practice platforms (THM, HTB …)", "منصات التدريب (THM و HTB …)"), icon: Trophy, run: () => go("#platforms") },
      { id: "athlete", group: tr("Go to", "انتقل إلى"), label: tr("Off the clock — the athlete (Al Ahly SC)", "خارج العمل: الرياضة (النادي الأهلي)"), icon: Trophy, run: () => go("#athlete") },
      { id: "gallery", group: tr("Go to", "انتقل إلى"), label: tr("Photo gallery — classes, events, races", "معرض الصور: المحاضرات والفعاليات والسباقات"), icon: Palette, run: () => visit("/gallery") },
      { id: "all-certs", group: tr("Go to", "انتقل إلى"), label: certs.length ? tr(`Certificates — all ${certs.length}`, `الشهادات: كل الـ ${certs.length}`) : tr("Certificates", "الشهادات"), icon: Award, run: () => visit("/certificates") },
      { id: "attack", group: tr("Go to", "انتقل إلى"), label: tr("MITRE ATT&CK coverage", "تغطية MITRE ATT&CK"), icon: Crosshair, run: () => go("#attack") },
      { id: "detections", group: tr("Go to", "انتقل إلى"), label: tr("Detection library (Wazuh rules)", "مكتبة قواعد الكشف (Wazuh)"), icon: Crosshair, run: () => go("#detections") },
      { id: "attack-pages", group: tr("Go to", "انتقل إلى"), label: tr("ATT&CK techniques — one page each", "أساليب ATT&CK: صفحة لكل أسلوب"), icon: Crosshair, run: () => visit("/attack") },
      { id: "training", group: tr("Go to", "انتقل إلى"), label: tr("Training for teams", "تدريب الفرق"), icon: GraduationCap, run: () => visit("/training") },
      { id: "triage", group: tr("Go to", "انتقل إلى"), label: tr("Triage challenge", "تحدي فرز التنبيهات"), icon: Crosshair, run: () => go("#triage") },
      { id: "wsa", group: tr("Go to", "انتقل إلى"), label: tr("PortSwigger Web Security Academy labs (29)", "مختبرات PortSwigger Web Security Academy (29)"), icon: FolderSearch, run: () => go("?q=PortSwigger#cases") },
      { id: "contact", group: tr("Go to", "انتقل إلى"), label: tr("Contact", "التواصل"), icon: Mail, run: () => go("#contact") },
      { id: "donations", group: tr("Go to", "انتقل إلى"), label: tr("Donate — buy me a coffee", "ادعمني: اشترِ لي قهوة"), icon: Coffee, run: () => go("#donate") },
      { id: "blog-page", group: tr("Go to", "انتقل إلى"), label: tr("Blog — cases, ATT&CK, videos", "المدونة: القضايا و ATT&CK والفيديوهات"), icon: FileText, run: () => visit("/blog") },
      { id: "blog", group: tr("Go to", "انتقل إلى"), label: tr("Case library", "مكتبة القضايا"), icon: FolderSearch, run: () => go("#cases") },
      { id: "videos", group: tr("Go to", "انتقل إلى"), label: tr("Videos", "الفيديوهات"), icon: PlayCircle, run: () => go("#videos") },
      {
        id: "theme", group: tr("Appearance", "المظهر"), label: isDark ? tr("Switch to light mode", "التبديل إلى الوضع الفاتح") : tr("Switch to dark mode", "التبديل إلى الوضع الداكن"),
        icon: isDark ? Sun : Moon,
        run: () => {
          setOpen(false);
          transitionTo(isDark ? "light" : "dark", {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
          });
        },
      },
      ...FX_DURATIONS.map((ms) => ({
        id: `fx-${ms}`,
        group: tr("Appearance", "المظهر"),
        label: tr(`Transition speed ${ms}ms${fxDuration === ms ? " (current)" : ""}`, `سرعة الانتقال ${ms}ms${fxDuration === ms ? " (الحالية)" : ""}`),
        hint: `${ms}ms`,
        icon: Gauge,
        run: () => {
          setFxDuration(ms);
          setFxDurationState(ms);
        },
      })),
      {
        /* WCAG 2.1.4 — lib/shortcut-prefs.ts */
        id: "single-keys", group: tr("Accessibility", "سهولة الاستخدام"),
        label: singleKeys ? tr("Turn single-key shortcuts off (/, ?, g + key)", "إيقاف اختصارات الزر الواحد (/ و ? و g + زر)") : tr("Turn single-key shortcuts back on", "تشغيل اختصارات الزر الواحد"),
        hint: singleKeys ? tr("on", "تعمل") : tr("off", "متوقفة"),
        icon: singleKeys ? KeyboardOff : Keyboard,
        run: () => setSingleKeyShortcuts(!singleKeys),
      },
      {
        id: "copy-email", group: tr("Actions", "إجراءات"), label: copied ? tr("Email copied!", "تم نسخ البريد!") : tr("Copy email address", "انسخ البريد الإلكتروني"),
        hint: c.email, icon: copied ? Check : Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(c.email);
            setCopied(true);
          } catch {
            window.location.href = `mailto:${c.email}`;
            setOpen(false);
          }
        },
      },
      {
        id: "cv", group: tr("Actions", "إجراءات"), label: tr("Download CV (PDF)", "حمّل السيرة الذاتية (PDF)"), icon: Download,
        run: () => {
          window.open(PROFILE.hero.cvUrl, "_blank", "noopener,noreferrer");
          setOpen(false);
        },
      },
      { id: "gh", group: tr("Social", "الحسابات"), label: tr("Open GitHub", "افتح GitHub"), hint: c.github, icon: Github, run: () => { window.open(`https://github.com/${c.github}`, "_blank", "noopener,noreferrer"); setOpen(false); } },
      { id: "li", group: tr("Social", "الحسابات"), label: tr("Open LinkedIn", "افتح LinkedIn"), icon: Linkedin, run: () => { window.open(c.linkedin, "_blank", "noopener,noreferrer"); setOpen(false); } },
      { id: "wuzzuf", group: tr("Social", "الحسابات"), label: tr("Open Wuzzuf", "افتح وظّف"), hint: tr("jobs profile", "ملف الوظائف"), icon: BriefcaseBusiness, run: () => { window.open(c.wuzzuf, "_blank", "noopener,noreferrer"); setOpen(false); } },
      { id: "wa", group: tr("Social", "الحسابات"), label: tr("Open WhatsApp", "افتح WhatsApp"), icon: MessageCircle, run: () => { window.open(`https://wa.me/${c.whatsapp}`, "_blank", "noopener,noreferrer"); setOpen(false); } },
      {
        id: "terminal", group: tr("Extras", "أشياء أخرى"), label: tr("Open the terminal", "افتح الـ terminal"), hint: "3omda", icon: SquareTerminal,
        run: () => { setOpen(false); window.dispatchEvent(new Event("sensei:open-terminal")); },
      },
      {
        id: "shortcuts", group: tr("Extras", "أشياء أخرى"), label: tr("Keyboard shortcuts", "اختصارات لوحة المفاتيح"), hint: "?", icon: Keyboard,
        run: () => { setOpen(false); window.dispatchEvent(new Event("sensei:open-shortcuts")); },
      },
    ];
  }, [go, visit, resolvedTheme, transitionTo, copied, fxDuration, singleKeys, certs.length, tr]);

  /* Cases, certificates and the journey pages join the list once you type */
  const caseCommands: Command[] = useMemo(
    () =>
      cases.map((item) => ({
        id: `case-${item.id}`,
        group: tr("Cases", "القضايا"),
        label: item.title,
        hint: item.category,
        words: [...(item.tags ?? []), ...(item.tools ?? [])].join(" "),
        icon: FolderSearch,
        run: () => visit(`/blog/${item.id}`),
      })),
    [visit, cases, tr]
  );

  const certCommands: Command[] = useMemo(
    () =>
      certs.map((cert) => ({
        id: `cert-${cert.slug}`,
        group: tr("Certificates", "الشهادات"),
        label: cert.title,
        hint: `${cert.issuer} · ${cert.kind}`,
        icon: Award,
        run: () => visit(certificatePagePath(cert.slug)),
      })),
    [visit, certs, tr]
  );

  const journeyCommands: Command[] = useMemo(
    () =>
      journey.map((item) => ({
        id: `journey-${item.slug}`,
        group: tr("Journey", "المسيرة"),
        label: item.title,
        hint: item.kind,
        icon: Route,
        run: () => visit(`/journey/${item.slug}`),
      })),
    [visit, journey, tr]
  );

  /* What the search box matches → the visible list */
  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    return [...commands, ...caseCommands, ...certCommands, ...journeyCommands].filter((c) =>
      matches(searchKey([c.label, c.group, c.hint, c.words].filter(Boolean).join(" ")), query)
    );
  }, [commands, caseCommands, certCommands, journeyCommands, query]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[index]?.run();
    }
  };

  const { mounted, leaving } = usePresence(open, 140);
  return (
    <>
      {mounted && (
        <div
          {...(ar ? { lang: "ar", dir: "rtl" } : {})}
          className={`${ar ? "lang-ar " : ""}${leaving ? "ui-fade-out" : "ui-fade-in"} fixed inset-0 z-[300] flex items-start justify-center bg-background/85 px-4 pt-[14vh]`}
          onClick={() => setOpen(false)}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={tr("Command palette", "البحث والأوامر")}
        >
          <div
            className={`${leaving ? "ui-pop-out" : "ui-pop-in"} w-full max-w-xl overflow-hidden border border-foreground/10 bg-surface`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-foreground/10 px-4">
              <Search size={16} className="shrink-0 text-foreground/40" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                onKeyDown={onKeyDown}
                placeholder={tr("Search the site — a page, a case, a certificate…", "ابحث في الموقع: صفحة أو قضية أو شهادة…")}
                className="w-full bg-transparent py-4 text-sm text-foreground outline-none placeholder:text-foreground/60"
                aria-label={tr("Search commands", "البحث في الأوامر")}
              />
              <kbd className="shrink-0 border border-foreground/15 px-1.5 py-0.5 font-mono text-[0.625rem] text-foreground/60">
                ESC
              </kbd>
            </div>

            <div className="max-h-[46vh] overflow-y-auto p-2" role="listbox">
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center font-mono text-xs text-foreground/60">
                  {tr(`Nothing matches “${query}”. Try a shorter or simpler word.`, `لا توجد نتائج لكلمة «${query}». جرّب كلمة أقصر أو أبسط.`)}
                </p>
              )}
              {filtered.map((cmd, i) => (
                <button
                  key={cmd.id}
                  role="option"
                  aria-selected={i === index}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => cmd.run()}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors ${
                    i === index ? "bg-primary/10 text-foreground" : "text-foreground/70"
                  }`}
                >
                  <cmd.icon
                    size={15}
                    className={i === index ? "text-primary-ink" : "text-foreground/40"}
                  />
                  <span className="flex-1 text-sm">{cmd.label}</span>
                  <span className="font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-foreground/60">
                    {cmd.group}
                  </span>
                  {cmd.hint && (
                    <span className="max-w-[180px] truncate font-mono text-[0.625rem] text-foreground/60">
                      {cmd.hint}
                    </span>
                  )}
                  {i === index && (
                    <ChevronRight size={14} className="text-primary-ink rtl:-scale-x-100" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-foreground/10 px-4 py-2.5 font-mono text-[0.625rem] text-foreground/60">
              <span className="flex items-center gap-1.5">
                <kbd className="border border-foreground/15 px-1">↑↓</kbd> {tr("navigate", "تنقّل")}
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="border border-foreground/15 px-1">↵</kbd> {tr("run", "افتح")}
              </span>
              <span className="ms-auto flex items-center gap-1.5">
                <kbd className="border border-foreground/15 px-1">Ctrl K</kbd> {tr("toggle", "إظهار/إخفاء")}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
