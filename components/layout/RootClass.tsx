"use client";

/* Puts classes on <html> while the page that renders it is open (components/layout/ArabicFrame.tsx) */

import { useEffect } from "react";

export default function RootClass({ name }: { name: string }) {
  useEffect(() => {
    const classes = name.split(" ").filter(Boolean);
    document.documentElement.classList.add(...classes);
    return () => document.documentElement.classList.remove(...classes);
  }, [name]);
  return null;
}
