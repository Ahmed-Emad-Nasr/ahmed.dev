"use client";

/*
 * ═══ components/layout/SiteNav.tsx — the TOP NAVIGATION BAR ═══
 * Sensei-Dev's navbar, with Ahmed's links. On every page (the home page
 * renders it in app/page.tsx, the other pages in components/layout/PageShell.tsx).
 *
 *   • Plain #links on the home page. On the other pages the same links open
 *     the home page at that section (/#work), with no prefetching.
 *   • The section you are reading is lit (IntersectionObserver), or "Blog"
 *     on a case page.
 *   • Phones and tablets under 1024px: a full-screen menu.
 *
 *   • "عربي" / "EN" opens the same page in the other language (lib/i18n.ts).
 *
 * Add / rename / reorder a link → navItems below (the #id must exist on the
 * home page; icon = any lucide-react icon).
 */

import { usePresence } from "@/lib/use-presence";
import Link from "@/components/ui/SiteLink";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { twinPath } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";
import { useEffect, useState, type ComponentProps } from "react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { SECTION_ADDED } from "@/lib/perf/schedule";
import { lockScroll } from "@/lib/scroll";
import {
  Menu,
  X,
  Home,
  Briefcase,
  Code2,
  Mail,
  BookOpen,
  Command,
  GraduationCap,
  Handshake,
  Route,
  Coffee,
} from "lucide-react";

/* Eight links, in page order. Every other section is one click away in the
   footer and the command palette (Ctrl+K). */
const navItems = [
  { name: "Home", ar: "الرئيسية", href: "#home", icon: Home },
  { name: "Services", ar: "الخدمات", href: "#services", icon: Handshake },
  { name: "Projects", ar: "المشاريع", href: "#work", icon: Code2 },
  { name: "Experience", ar: "الخبرات", href: "#experience", icon: Briefcase },
  /* Pages of their own (lib/routes.ts) */
  { name: "Blog", ar: "المدونة", href: "/blog", icon: BookOpen },
  { name: "Teaching", ar: "التدريس", href: "/teaching", icon: GraduationCap },
  { name: "Journey", ar: "المسيرة", href: "/journey", icon: Route },
  { name: "Contact", ar: "تواصل", href: "#contact", icon: Mail },
];

/* "/blog" → that page. "#work" → the section on the home page: a plain
   jump there, /#work from any other page. */
function NavAnchor({ onHome, href, ...rest }: { onHome: boolean; href: string } & Omit<ComponentProps<"a">, "href">) {
  if (href.startsWith("/")) return <Link href={href} {...rest} />;
  return onHome ? <a href={href} {...rest} /> : <Link href={`/${href}`} {...rest} />;
}

/* The yellow "Buy me a coffee" button → the donate page (/donate).
   No animations. Icon only where the bar is narrow. */
function CoffeeButton({ onClick, ar }: { onClick: () => void; ar: boolean }) {
  return (
    <Link
      href="/donate"
      onClick={onClick}
      aria-label={ar ? "اشتري لي قهوة" : "Buy me a coffee"}
      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FFDD00] px-3 text-[13px] font-bold text-black hover:bg-[#F2D200]"
    >
      <Coffee size={18} strokeWidth={2} aria-hidden="true" />
      <span className="hidden sm:inline lg:hidden xl:inline">{ar ? "اشتري لي قهوة" : "Buy me a coffee"}</span>
    </Link>
  );
}

/* The same page in the other language: "عربي" on English pages, "EN" on
   Arabic ones. A plain link to the exact address (never localised again). */
function LangSwitch({ pathname, ar }: { pathname: string; ar: boolean }) {
  const twin = twinPath(pathname);
  if (!twin) return null;
  return (
    <NextLink
      href={twin}
      prefetch={false}
      lang={ar ? "en" : "ar"}
      hrefLang={ar ? "en" : "ar"}
      aria-label={ar ? "EN — read this page in English" : "عربي — اقرأ هذه الصفحة بالعربية"}
      className="flex h-11 min-w-11 shrink-0 items-center justify-center border border-foreground/10 bg-foreground/[0.03] px-2.5 font-mono text-[13px] font-bold text-foreground/70 transition-colors duration-300 hover:border-primary hover:text-primary-ink"
    >
      {ar ? "EN" : "عربي"}
    </NextLink>
  );
}

export default function SiteNav() {
  const pathname = usePathname() || "/";
  const { ar, lang, tr } = useLang();
  const onHome = /^\/(?:ar\/?)?$/.test(pathname);
  const [isOpen, setIsOpen] = useState(false);
  /* The menu stays up for its 0.3 s fade when it closes */
  const menu = usePresence(isOpen, 300);
  const [active, setActive] = useState("#home");
  /* On the home page: the section on screen. Elsewhere: the page's own link
     (/blog/<case>, /videos/<video>, /attack and /writeups count as the blog;
     /ar/teaching and /training as teaching) */
  const page = pathname
    .replace(/^\/ar(?=\/)/, "")
    .replace(/^\/(videos(?=\/)|attack|writeups)/, "/blog")
    .replace(/^\/training/, "/teaching");
  const current = onHome
    ? active
    : (navItems.find((i) => i.href.startsWith("/") && (page === i.href || page.startsWith(`${i.href}/`)))?.href ?? "");

  /* Moving between the languages without a page load: tell the browser (and
     screen readers) which one it is now. On a full load the HTML says it. */
  useEffect(() => {
    /* /sadaqa is one page, in Arabic, for everyone */
    document.documentElement.lang = pathname.startsWith("/sadaqa") ? "ar" : lang;
  }, [lang, pathname]);

  useEffect(() => {
    if (!onHome) return;
    const ids = navItems.filter((i) => i.href.startsWith("#")).map((i) => i.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    /* Looked up again when a section arrives late (lib/perf/schedule.ts) */
    const watch = () =>
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    watch();
    window.addEventListener(SECTION_ADDED, watch);
    return () => {
      observer.disconnect();
      window.removeEventListener(SECTION_ADDED, watch);
    };
  }, [onHome]);

  /* While the menu is open: the page stands still (same counted lock as the
     palette and terminal), Esc closes it, and so does widening the window to
     the desktop bar (the menu is hidden there, so the page would stay locked) */
  useEffect(() => {
    if (!isOpen) return;
    lockScroll(true);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onResize = () => {
      if (desktop.matches) setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [isOpen]);

  return (
    <>
      {/* ─── Main Navigation Bar ─── */}
      <nav
        aria-label={tr("Main", "القائمة الرئيسية")}
        data-site-header="true"
        className="fixed z-[100] left-1/2 -translate-x-1/2 backdrop-blur-md bg-background/75 border border-foreground/10 px-4 md:px-8 py-2 md:py-3 flex items-center justify-between"
        style={{
          width: "95%",
          top: 20,
          borderTop: "2px solid var(--primary)",
          clipPath: "polygon(0 0, 100% 0, 98% 100%, 2% 100%)",
        }}
      >
        {/* Logo */}
        <NavAnchor
          onHome={onHome}
          href="#home"
          className="font-display font-bold text-lg md:text-xl tracking-tighter cursor-pointer flex items-center group shrink-0"
          aria-label={tr("AE. — Ahmed Emad Nasr, home", "AE. — أحمد عماد نصر، الصفحة الرئيسية")}
        >
          <span className="text-foreground group-hover:text-primary-ink transition-colors duration-300">
            AE
          </span>
          <span className="text-primary text-2xl leading-none">.</span>
        </NavAnchor>

        {/* Desktop Menu — from 1024px */}
        <div className="hidden lg:flex items-center gap-5 2xl:gap-7">
          {navItems.map((item) => (
            <NavAnchor
              onHome={onHome}
              key={item.name}
              href={item.href}
              aria-current={current === item.href ? "page" : undefined}
              className={`relative flex min-h-11 items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.1em] transition-colors duration-200 group ${
                current === item.href ? "text-foreground" : "text-foreground/60 hover:text-foreground"
              }`}
            >
              <item.icon
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className={`hidden xl:block transition-colors duration-300 ${current === item.href ? "text-primary-ink" : "text-foreground/30 group-hover:text-primary-ink"}`}
              />
              <span>{tr(item.name, item.ar)}</span>
            </NavAnchor>
          ))}
        </div>

        {/* Mobile Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <CoffeeButton onClick={() => setIsOpen(false)} ar={ar} />
          <LangSwitch pathname={pathname} ar={ar} />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="relative flex min-h-11 min-w-11 items-center justify-center p-2 text-foreground/60 hover:text-primary-ink transition-colors z-[110]"
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            aria-label={isOpen ? tr("Close menu", "إغلاق القائمة") : tr("Open menu", "فتح القائمة")}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Desktop theme toggle */}
        <div className="hidden lg:flex items-center gap-2">
          <CoffeeButton onClick={() => setIsOpen(false)} ar={ar} />
          <LangSwitch pathname={pathname} ar={ar} />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("sensei:palette"))}
            aria-label={tr("Open command palette (Ctrl+K)", "افتح البحث (Ctrl+K)")}
            data-tip={tr("Search · Ctrl K", "بحث · Ctrl K")}
            className="flex items-center gap-1.5 border border-foreground/10 bg-foreground/[0.03] px-2.5 py-2.5 font-mono text-[11px] text-foreground/60 transition-colors duration-300 hover:border-primary hover:text-primary-ink"
          >
            <Command size={14} />
            <kbd>K</kbd>
          </button>
          <ThemeToggle />
        </div>
      </nav>

      {/* ─── Mobile Full-Screen Overlay ───
          The bar stays on top of it, and its menu button turns into the
          close button. */}
      {menu.mounted && (
          <div
            id="mobile-nav"
            style={{ animationDuration: "0.3s" }}
            className={`${menu.leaving ? "ui-fade-out" : "ui-fade-in"} fixed inset-0 z-[95] lg:hidden bg-background/95 flex flex-col overflow-y-auto`}
            onClick={() => setIsOpen(false)}
          >
            {/* Background Decorative Kanji */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
              aria-hidden="true"
            >
              <span className="text-foreground/[0.02] text-[40vw] font-black leading-none">
                武
              </span>
            </div>

            {/* Red accent lines */}
            <div className="absolute top-0 start-0 w-full h-[2px] bg-primary" />
            <div className="absolute bottom-0 start-0 w-full h-[2px] bg-primary/30" />
            <div className="absolute top-0 start-8 w-[2px] h-full bg-foreground/[0.03]" />

            {/* Navigation Items */}
            <div
              className="flex flex-col [justify-content:safe_center] flex-1 px-6 sm:px-10 pt-24 pb-10 gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {navItems.map((item, idx) => (
                <div
                  key={item.name}
                  style={{ animationDelay: `${(0.1 + idx * 0.07).toFixed(2)}s` }}
                  className="ui-slide-in border-b border-foreground/5 last:border-b-0"
                >
                  <NavAnchor
                    onHome={onHome}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="group relative flex items-center gap-4 sm:gap-6 py-4"
                  >
                    {/* Index Number */}
                    <span className="font-mono text-[11px] text-foreground/60 w-6 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    {/* Icon */}
                    <item.icon
                      size={24}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="shrink-0 text-foreground/15 group-hover:text-primary-ink transition-colors duration-300"
                    />

                    {/* Name */}
                    <span className="min-w-0 font-display text-[clamp(1.375rem,7.2vw,1.875rem)] font-black text-foreground uppercase tracking-tight group-hover:text-primary-ink transition-colors duration-300">
                      {tr(item.name, item.ar)}
                    </span>

                    {/* Red accent on hover */}
                    <span className="absolute start-0 top-1/2 -translate-y-1/2 w-6 h-[2px] bg-primary origin-left rtl:origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                  </NavAnchor>
                </div>
              ))}

              {/* Bottom tagline */}
              <div style={{ animationDelay: "0.6s", animationDuration: "0.3s" }} className="ui-fade-in mt-12 flex flex-col gap-3">
                <div className="w-16 h-[2px] bg-primary" />
                <span className="text-[11px] font-mono text-foreground/60 tracking-[0.16em] uppercase">
                  {tr("Ahmed Emad Nasr", "أحمد عماد نصر")}
                </span>
              </div>
            </div>
          </div>
      )}
    </>
  );
}
