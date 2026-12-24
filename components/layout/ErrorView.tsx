"use client";

/* The error page's content: a message and a retry instead of a blank page

   ═══ components/layout/ErrorView.tsx — loaded by app/error.tsx, only when a
   page CRASHES while running in the browser ═══
   Next.js shows this automatically if any component throws an error. The
   navbar and footer still work (PageShell). To change the wording, edit the
   <h1> and the <p> below. app/global-error.tsx is the fallback for when even
   app/layout.tsx crashes. */

import { useEffect } from "react";
import Link from "@/components/ui/SiteLink";
import { RotateCcw } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import {
  ctaPrimary, ctaSecondary,
  statusActions, statusCode, statusInner, statusLede, statusPage, statusReport, statusTitle,
} from "@/components/ui/kit";
import { useLang } from "@/lib/use-lang";

export default function ErrorView({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { tr } = useLang();
  useEffect(() => {
    /*
     * The site is a static export on GitHub Pages — there's no server to receive error
     * reports. The console is the only place available, and it's enough: if someone
     * reports a problem you can ask them to open it.
     *
     * If you add a monitoring service later (Sentry, for example), it goes here.
     */
    console.error("[portfolio] unhandled error:", error);
  }, [error]);

  return (
    <PageShell>
      <section className={statusPage}>
        <div className={statusInner}>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-[2px] bg-primary" aria-hidden="true" />
            <span className="text-primary-ink text-[0.6875rem] font-mono font-bold tracking-[0.35em] uppercase">{tr("Something went wrong", "حدث خطأ")}</span>
          </div>
          <p className={statusCode} aria-hidden="true">ERR</p>

          <h1 className={statusTitle}>{tr("Something", "حدث")} <span className="text-primary italic">{tr("broke.", "عطل.")}</span></h1>
          <p className={statusLede}>
            {tr(
              "This part of the page failed to load — the fault is on the site, not on your device. Press “Try again”; if it happens twice, the rest of the site still works.",
              "تعذّر تحميل هذا الجزء من الصفحة، والخطأ من الموقع وليس من جهازك. اضغط «حاول مرة أخرى»، وإذا تكرر فبقية الموقع تعمل.",
            )}
          </p>

          <nav className={statusActions} aria-label={tr("Recovery options", "خيارات المتابعة")}>
            {/* reset tries to re-render the part that crashed without a full reload —
                most transient errors are resolved by it. */}
            <button type="button" className={ctaPrimary} onClick={reset}>
              <RotateCcw size={16} /> {tr("Try again", "حاول مرة أخرى")}
            </button>
            <Link href="/" className={ctaSecondary}>{tr("Go to the home page", "الصفحة الرئيسية")}</Link>
            <Link href="/blog#cases" className={ctaSecondary}>{tr("Browse the cases", "تصفّح القضايا")}</Link>
          </nav>

          {/* digest is the hash Next generates for the error. It's shown so that if someone
              reports a problem they can give you this number instead of a vague description. */}
          {error.digest && (
            <p className={statusReport}>{tr("Error reference:", "رقم الخطأ:")} {error.digest}</p>
          )}
        </div>
      </section>
    </PageShell>
  );
}
