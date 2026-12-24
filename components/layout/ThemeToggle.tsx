"use client";

/*
 * ═══ components/layout/ThemeToggle.tsx — the sun/moon button in the navbar ═══
 * On click it asks ThemeFxProvider to switch theme with the animated wipe
 * starting from the click point (x, y). Before React has loaded it shows an
 * empty square of the same size (the real theme isn't known yet).
 */

import type { MouseEvent } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useThemeFx } from "@/components/layout/ThemeFxProvider";
import { useMounted } from "@/lib/use-client";
import { useLang } from "@/lib/use-lang";

export function ThemeToggle() {
  const { tr } = useLang();
  const { resolvedTheme } = useTheme();
  const { transitionTo } = useThemeFx();
  const mounted = useMounted();

  // Never show stale UI: render a neutral placeholder until mounted.
  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-11 w-11 border border-foreground/10 bg-foreground/[0.03]"
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    transitionTo(isDark ? "light" : "dark", { x: e.clientX, y: e.clientY });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? tr("Switch to light mode", "التبديل إلى الوضع الفاتح") : tr("Switch to dark mode", "التبديل إلى الوضع الداكن")}
      data-tip={isDark ? tr("Light mode", "الوضع الفاتح") : tr("Dark mode", "الوضع الداكن")}
      className="flex h-11 w-11 items-center justify-center border border-foreground/10 bg-foreground/[0.03] text-foreground/60 transition-colors duration-300 hover:border-primary hover:text-primary-ink"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
