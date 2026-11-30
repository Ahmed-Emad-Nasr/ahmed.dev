/* ═══ components/ui/CountUp.tsx ═══
   Usage: <CountUp target={300} suffix="+" />  → "300+"
          <CountUpText text="40,884" />        → "40,884"
   The numbers are shown as they are, in the page's HTML — what a reader,
   a crawler or a screen reader sees at once. The card around them fades in
   (components/ui/FadeIn.tsx); the numbers no longer count up from 0, which
   kept a timer running on every number and showed "0" to search engines. */

const fmt = (n: number, suffix: string) => `${n.toLocaleString("en-US")}${suffix}`;

export function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  return <span>{fmt(target, suffix)}</span>;
}

export function CountUpText({ text }: { text: string }) {
  return <span>{text}</span>;
}
