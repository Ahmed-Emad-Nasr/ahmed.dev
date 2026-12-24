"use client";

/* Keyboard users: the first Tab shows this link; it jumps past the navbar */

import { useLang } from "@/lib/use-lang";

export default function SkipLink() {
  const { tr } = useLang();
  return (
    <a href="#main-content" className="skip-link">
      {tr("Skip to content", "انتقل إلى المحتوى")}
    </a>
  );
}
