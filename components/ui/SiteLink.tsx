"use client";

/*
 * ═══ components/ui/SiteLink.tsx — a link to another page of the site ═══
 * next/link that keeps the reader in their language: href="/blog" opens
 * /ar/blog from an Arabic page (lib/i18n.ts → localPath). Nothing is
 * prefetched just because a link is on screen (lib/perf/HoverPrefetch.tsx).
 */

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "@/lib/use-lang";

export default function SiteLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { path } = useLang();
  return <Link prefetch={false} href={path(href)} {...rest} />;
}
