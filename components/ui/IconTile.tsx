/*
 * ═══ components/ui/IconTile.tsx — a square icon badge ═══
 * The contact form and the donations card use it for their headers and rows:
 * a sharp-edged tile with a soft red gradient, a small corner mark and an icon.
 * Put `group/row` on the element around it: on hover the tile lights up and
 * the icon tilts a little. Decorative only (aria-hidden).
 */

import type { LucideIcon } from "lucide-react";

export default function IconTile({
  icon: Icon,
  size = "md",
  className = "",
}: {
  icon: LucideIcon;
  size?: "md" | "lg";
  className?: string;
}) {
  const box = size === "lg" ? "h-12 w-12" : "h-10 w-10";
  return (
    <span
      aria-hidden="true"
      className={`relative flex ${box} shrink-0 items-center justify-center border border-primary/30 bg-gradient-to-br from-primary/20 to-primary/[0.04] text-primary-ink transition-all duration-300 group-hover/row:border-primary/60 group-hover/row:shadow-[0_0_18px_-4px_var(--primary)] ${className}`}
    >
      <span className="absolute -right-px -top-px h-1.5 w-1.5 bg-primary" />
      <Icon
        size={size === "lg" ? 22 : 18}
        strokeWidth={1.75}
        className="transition-transform duration-300 group-hover/row:-rotate-6 group-hover/row:scale-110"
      />
    </span>
  );
}
