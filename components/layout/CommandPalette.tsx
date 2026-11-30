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
import { AnimatePresence, m as motion } from "framer-motion";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import {
  MessageSquareQuote,
  Wrench,
  Route,
  Home,
  Briefcase,
  Code2,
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
import { CERTIFICATES, certificatePagePath } from "@/data/certificates";
import { normalizePublicHref } from "@/lib/shared";
import { goToSection } from "@/lib/perf/jump";
import { lockScroll } from "@/lib/scroll";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { useThemeFx } from "@/components/layout/ThemeFxProvider";
import { FX_DURATIONS, getFxDuration, setFxDuration } from "@/lib/fx";
import { SHORTCUTS_EVENT, setSingleKeyShortcuts, singleKeyShortcutsOn } from "@/lib/shortcut-prefs";

/* One row in the palette */
interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  run: () => void | Promise<void>;
}

/* Cases to search, fetched from /palette-index.json when the palette first opens */
type CaseIndexEntry = { id: string; title: string; category: string };
/* The /journey pages, fetched from /journey-index.json the same way */
type JourneyIndexEntry = { slug: string; title: string; kind: string };

/* Loaded on demand by PaletteMount, so it starts open */
export default function CommandPalette() {
  const [open, setOpen] = useState(true);
  const [cases, setCases] = useState<readonly CaseIndexEntry[]>([]);
  const [journey, setJourney] = useState<readonly JourneyIndexEntry[]>([]);
  useEffect(() => {
    let alive = true;
    fetch(normalizePublicHref("/palette-index.json"))
      .then((r) => (r.ok ? r.json() : []))
      .then((list: CaseIndexEntry[]) => alive && setCases(list))
      .catch(() => {});
    fetch(normalizePublicHref("/journey-index.json"))
      .then((r) => (r.ok ? r.json() : []))
      .then((list: JourneyIndexEntry[]) => alive && setJourney(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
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
      router.push(path);
    },
    [router]
  );

  /* ═══ The fixed commands — add / edit / remove entries here ═══ */
  const commands: Command[] = useMemo(() => {
    const c = PROFILE.contact;
    const isDark = resolvedTheme === "dark";
    return [
      { id: "home", group: "Go to", label: "Home", icon: Home, run: () => go("#home") },
      { id: "services", group: "Go to", label: "Services — what I do", icon: Briefcase, run: () => go("#services") },
      { id: "work", group: "Go to", label: "Selected work", icon: Code2, run: () => go("#work") },
      { id: "lab", group: "Go to", label: "Home labs — SOC, Active Directory, Security Onion, malware", icon: Code2, run: () => visit("/labs") },
      { id: "tools", group: "Go to", label: "Tools of the trade", icon: Wrench, run: () => go("#tools") },
      { id: "experience", group: "Go to", label: "Experience", icon: Briefcase, run: () => go("#experience") },
      { id: "journey", group: "Go to", label: "The journey — path, platforms, recommendations, the track", icon: Route, run: () => visit("/journey") },
      { id: "path", group: "Go to", label: "The path — year by year", icon: Route, run: () => go("#path") },
      { id: "teaching", group: "Go to", label: "Teaching — the course & student feedback", icon: GraduationCap, run: () => visit("/teaching") },
      { id: "testimonials", group: "Go to", label: "Recommendations", icon: MessageSquareQuote, run: () => go("#testimonials") },
      { id: "student-feedback", group: "Go to", label: "Student feedback", icon: MessageSquareQuote, run: () => go("#student-feedback") },
      { id: "platforms", group: "Go to", label: "Practice platforms (THM, HTB …)", icon: Trophy, run: () => go("#platforms") },
      { id: "athlete", group: "Go to", label: "Off the clock — the athlete (Al Ahly SC)", icon: Trophy, run: () => go("#athlete") },
      { id: "gallery", group: "Go to", label: "Photo gallery — classes, events, races", icon: Palette, run: () => visit("/gallery") },
      { id: "all-certs", group: "Go to", label: `Certificates — all ${CERTIFICATES.length}`, icon: Award, run: () => visit("/certificates") },
      { id: "attack", group: "Go to", label: "MITRE ATT&CK coverage", icon: Crosshair, run: () => go("#attack") },
      { id: "detections", group: "Go to", label: "Detection library (Wazuh rules)", icon: Crosshair, run: () => go("#detections") },
      { id: "attack-pages", group: "Go to", label: "ATT&CK techniques — one page each", icon: Crosshair, run: () => visit("/attack") },
      { id: "training", group: "Go to", label: "Training for teams", icon: GraduationCap, run: () => visit("/training") },
      { id: "triage", group: "Go to", label: "Triage challenge", icon: Crosshair, run: () => go("#triage") },
      { id: "wsa", group: "Go to", label: "PortSwigger Web Security Academy labs (29)", icon: FolderSearch, run: () => go("?q=PortSwigger#cases") },
      { id: "contact", group: "Go to", label: "Contact", icon: Mail, run: () => go("#contact") },
      { id: "blog-page", group: "Go to", label: "Blog — cases, ATT&CK, videos", icon: FileText, run: () => visit("/blog") },
      { id: "blog", group: "Go to", label: "Case library", icon: FolderSearch, run: () => go("#cases") },
      { id: "videos", group: "Go to", label: "Videos", icon: PlayCircle, run: () => go("#videos") },
      {
        id: "theme", group: "Appearance", label: isDark ? "Switch to light mode" : "Switch to dark mode",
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
        group: "Appearance",
        label: `Transition speed ${ms}ms${fxDuration === ms ? " (current)" : ""}`,
        hint: `${ms}ms`,
        icon: Gauge,
        run: () => {
          setFxDuration(ms);
          setFxDurationState(ms);
        },
      })),
      {
        /* WCAG 2.1.4 — lib/shortcut-prefs.ts */
        id: "single-keys", group: "Accessibility",
        label: singleKeys ? "Turn single-key shortcuts off (/, ?, g + key)" : "Turn single-key shortcuts back on",
        hint: singleKeys ? "on" : "off",
        icon: singleKeys ? KeyboardOff : Keyboard,
        run: () => setSingleKeyShortcuts(!singleKeys),
      },
      {
        id: "copy-email", group: "Actions", label: copied ? "Email copied!" : "Copy email address",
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
        id: "cv", group: "Actions", label: "Download CV (PDF)", icon: Download,
        run: () => {
          window.open(PROFILE.hero.cvUrl, "_blank", "noopener,noreferrer");
          setOpen(false);
        },
      },
      { id: "gh", group: "Social", label: "Open GitHub", hint: c.github, icon: Github, run: () => { window.open(`https://github.com/${c.github}`, "_blank", "noopener,noreferrer"); setOpen(false); } },
      { id: "li", group: "Social", label: "Open LinkedIn", icon: Linkedin, run: () => { window.open(c.linkedin, "_blank", "noopener,noreferrer"); setOpen(false); } },
      { id: "wuzzuf", group: "Social", label: "Open Wuzzuf", hint: "jobs profile", icon: BriefcaseBusiness, run: () => { window.open(c.wuzzuf, "_blank", "noopener,noreferrer"); setOpen(false); } },
      { id: "wa", group: "Social", label: "Open WhatsApp", icon: MessageCircle, run: () => { window.open(`https://wa.me/${c.whatsapp}`, "_blank", "noopener,noreferrer"); setOpen(false); } },
      {
        id: "terminal", group: "Extras", label: "Open the terminal", hint: "3omda", icon: SquareTerminal,
        run: () => { setOpen(false); window.dispatchEvent(new Event("sensei:open-terminal")); },
      },
      {
        id: "shortcuts", group: "Extras", label: "Keyboard shortcuts", hint: "?", icon: Keyboard,
        run: () => { setOpen(false); window.dispatchEvent(new Event("sensei:open-shortcuts")); },
      },
    ];
  }, [go, visit, resolvedTheme, transitionTo, copied, fxDuration, singleKeys]);

  /* Cases, certificates and the journey pages join the list once you type */
  const caseCommands: Command[] = useMemo(
    () =>
      cases.map((item) => ({
        id: `case-${item.id}`,
        group: "Cases",
        label: item.title,
        hint: item.category,
        icon: FolderSearch,
        run: () => visit(`/blog/${item.id}`),
      })),
    [visit, cases]
  );

  const certCommands: Command[] = useMemo(
    () =>
      CERTIFICATES.map((cert) => ({
        id: `cert-${cert.slug}`,
        group: "Certificates",
        label: cert.title,
        hint: `${cert.issuer} · ${cert.kind}`,
        icon: Award,
        run: () => visit(certificatePagePath(cert.slug)),
      })),
    [visit]
  );

  const journeyCommands: Command[] = useMemo(
    () =>
      journey.map((item) => ({
        id: `journey-${item.slug}`,
        group: "Journey",
        label: item.title,
        hint: item.kind,
        icon: Route,
        run: () => visit(`/journey/${item.slug}`),
      })),
    [visit, journey]
  );

  /* What the search box matches → the visible list */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return [...commands, ...caseCommands, ...certCommands, ...journeyCommands].filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint ?? "").toLowerCase().includes(q)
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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-[300] flex items-start justify-center bg-background/85 px-4 pt-[14vh]"
          onClick={() => setOpen(false)}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.983 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -7, scale: 0.983 }}
            transition={{ duration: 0.132 }}
            className="w-full max-w-xl overflow-hidden border border-foreground/10 bg-surface"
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
                placeholder="Search the site — a page, a case, a certificate…"
                className="w-full bg-transparent py-4 text-sm text-foreground outline-none placeholder:text-foreground/60"
                aria-label="Search commands"
              />
              <kbd className="shrink-0 border border-foreground/15 px-1.5 py-0.5 font-mono text-[0.625rem] text-foreground/60">
                ESC
              </kbd>
            </div>

            <div className="max-h-[46vh] overflow-y-auto p-2" role="listbox">
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center font-mono text-xs text-foreground/60">
                  Nothing matches “{query}”. Try a shorter or simpler word.
                </p>
              )}
              {filtered.map((cmd, i) => (
                <button
                  key={cmd.id}
                  role="option"
                  aria-selected={i === index}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => cmd.run()}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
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
                    <ChevronRight size={14} className="text-primary-ink" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-foreground/10 px-4 py-2.5 font-mono text-[0.625rem] text-foreground/60">
              <span className="flex items-center gap-1.5">
                <kbd className="border border-foreground/15 px-1">↑↓</kbd> navigate
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="border border-foreground/15 px-1">↵</kbd> run
              </span>
              <span className="ml-auto flex items-center gap-1.5">
                <kbd className="border border-foreground/15 px-1">Ctrl K</kbd> toggle
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
