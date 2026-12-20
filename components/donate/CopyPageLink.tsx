"use client";

/* The "copy the link to this page" button of the donate pages (EN and AR). */

import { Check, Link2 } from "lucide-react";
import { useCopyLink } from "@/lib/use-copy-link";

export default function CopyPageLink({ url, labels }: { url: string; labels: { copy: string; done: string; failed: string } }) {
  const { state, copy } = useCopyLink();
  return (
    <button
      type="button"
      onClick={() => void copy(url)}
      className="inline-flex min-h-11 items-center gap-2 border border-foreground/10 bg-foreground/5 px-4 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.15em] text-foreground/80 transition-colors hover:border-primary/40"
    >
      {state === "done" ? <Check size={14} className="text-tertiary" aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
      <span role="status">{state === "done" ? labels.done : state === "error" ? labels.failed : labels.copy}</span>
    </button>
  );
}
