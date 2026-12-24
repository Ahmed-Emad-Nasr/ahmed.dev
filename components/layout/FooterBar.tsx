"use client";

/*
 * ═══ components/layout/FooterBar.tsx — the LAST LINE of every page ═══
 *
 * The mark, © year, Blog • Gallery • CV and the design credit. The home page
 * ends with it (app/page.tsx); the case pages get it from PageShell.
 * It spans the full width of the page and stays on ONE row from lg (1024px)
 * up — nothing in it may wrap there (whitespace-nowrap, no flex-wrap). On a
 * phone, where one row cannot fit, the three parts stack and the links wrap.
 * Under it, centred: "Updated <date>" and, while it applies, the
 * national-service note (data/status.ts).
 * (mb-16 below lg: the back-to-top button never covers it on a phone)
 *
 * HOW TO EDIT
 *   • Footer links → the <nav> below. "Security" opens
 *     /.well-known/security.txt; "PGP" appears once a key is published
 *     (PROFILE.contact.pgpFingerprint in data/profile.ts).
 *   • The name / GitHub link → PROFILE in data/profile.ts.
 */

import Link from "@/components/ui/SiteLink";
import { PROFILE, PROFILE_AR } from "@/data/profile";
import { dayMonthYear } from "@/lib/dates";
import type { Lang } from "@/lib/i18n";
import { PGP_KEY_FILE, REPO_URL, normalizePublicHref } from "@/lib/shared";
import { SERVICE, onService } from "@/data/status";
import Ayah from "@/components/ui/Ayah";
import { useLang } from "@/lib/use-lang";

/* When this copy of the site was built (next.config.mjs), shown as
   "Updated 24 Nov 2026" in Cairo time */
const BUILT_AT = process.env.NEXT_PUBLIC_BUILT_AT || "";
const builtOn = (iso: string, lang: Lang): string => {
  if (!iso) return "";
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date(iso)).split("-").map(Number);
  return dayMonthYear(y!, m!, d!, lang);
};

/* The last line of every page: the mark, the copyright, the legal pages and
   the design credit */
export default function FooterBar({ className = "" }: { className?: string }) {
  const { tr, lang } = useLang();
  const currentYear = new Date().getFullYear();
  return (
    <div className={`hud-line pt-8 border-t border-foreground/5 text-on-surface-variant font-mono text-[0.625rem] uppercase ${className}`}>
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 lg:gap-4 xl:gap-8 text-on-surface-variant font-mono text-[0.625rem] tracking-[0.3em] lg:tracking-[0.05em] xl:tracking-[0.12em] 2xl:tracking-[0.16em] lg:whitespace-nowrap">
        <div className="flex items-center gap-4 shrink-0">
          <span className="text-primary-ink font-black text-base tracking-normal font-display">
            AE.
          </span>
          {/* The HTML is built once; the year can roll over before the next
              build, so the browser's year wins without a hydration warning */}
          <span suppressHydrationWarning>
            © {currentYear} {tr(PROFILE.name, PROFILE_AR.name)}
          </span>
        </div>
        {/* [&_a]:min-h-6: every link is at least 24px tall, so wrapped rows on
            a phone stay easy to tap (WCAG 2.5.8 target size) */}
        <nav aria-label={tr("Site information", "روابط الموقع")} className="flex flex-wrap lg:flex-nowrap items-center justify-center gap-x-4 lg:gap-x-1.5 xl:gap-x-2.5 2xl:gap-x-4 gap-y-2 [&_a]:inline-flex [&_a]:min-h-6 [&_a]:items-center">
          <Link href="/blog" className="hover:text-primary-ink transition-colors">{tr("Blog", "المدونة")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/teaching" className="hover:text-primary-ink transition-colors">{tr("Teaching", "التدريس")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/certificates" className="hover:text-primary-ink transition-colors">{tr("Certificates", "الشهادات")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/gallery" className="hover:text-primary-ink transition-colors">{tr("Gallery", "الصور")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/videos" className="hover:text-primary-ink transition-colors">{tr("Videos", "الفيديوهات")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/attack" className="hover:text-primary-ink transition-colors">ATT&amp;CK</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/labs" className="hover:text-primary-ink transition-colors">{tr("Labs", "المختبرات")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          {/* Remembrances and duas, in Arabic (app/sadaqa/page.tsx) */}
          <Link href="/sadaqa" lang="ar" className="hover:text-primary-ink transition-colors">صدقة جارية</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          <Link href="/training" className="hover:text-primary-ink transition-colors">{tr("Training", "التدريب")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          {/* The CV page (it has the PDF download) */}
          <Link href="/cv" className="hover:text-primary-ink transition-colors">{tr("CV", "السيرة الذاتية")}</Link>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          {/* A file, not a page: how to report a security issue */}
          <a href={normalizePublicHref(".well-known/security.txt")} className="hover:text-primary-ink transition-colors">
            {tr("Security", "الأمان")}
          </a>
          <span className="text-primary-ink" aria-hidden="true">•</span>
          {/* Code GPL-3.0, content all rights reserved (CONTENT-LICENSE.md) */}
          <a
            href={`${REPO_URL}/blob/master/CONTENT-LICENSE.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary-ink transition-colors"
          >
            {tr("License", "الترخيص")}
          </a>
          {PROFILE.contact.pgpFingerprint && (
            <>
              <span className="text-primary-ink" aria-hidden="true">•</span>
              <a
                href={normalizePublicHref(PGP_KEY_FILE)}
                title={tr(`PGP fingerprint: ${PROFILE.contact.pgpFingerprint}`, `بصمة PGP: ${PROFILE.contact.pgpFingerprint}`)}
                className="hover:text-primary-ink transition-colors"
              >
                PGP
              </a>
            </>
          )}
        </nav>
        {/* The design credit: on a phone / tablet (its own line) and on wide
            screens. Between 1024 and 1535px the one-line row has no room for
            it — it pushed the page sideways (the © line already has the name) */}
        <div className="flex lg:hidden 2xl:flex items-center gap-2 shrink-0 whitespace-nowrap text-on-surface-variant">
          <span>
            {tr("Design", "تصميم")}{" "}
            <a
              href={`https://github.com/${PROFILE.contact.github}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary-ink transition-colors"
            >
              {tr("Ahmed Emad Nasr", "أحمد عماد نصر")}
            </a>
          </span>
        </div>
      </div>
      {/* Hud 88 — the words of Shu'ayb (peace be upon him) */}
      <p className="mt-6 px-4 text-center">
        <Ayah source="هود: 88" className="text-base leading-loose text-foreground/70">
          وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ
        </Ayah>
      </p>
      {/* The day of the last deploy (the site rebuilds daily, so this shows it
          is alive), and the national-service note while it applies
          (data/status.ts) */}
      <p className="mt-3 mb-16 lg:mb-0 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 tracking-[0.3em]" suppressHydrationWarning>
        <span>
          {tr("Updated", "آخر تحديث")} <time dateTime={BUILT_AT}>{builtOn(BUILT_AT, lang)}</time>
        </span>
        {onService() && (
          <>
            <span className="text-primary-ink" aria-hidden="true">•</span>
            <span>{tr(SERVICE.footer, SERVICE.footerAr)}</span>
          </>
        )}
      </p>
    </div>
  );
}
