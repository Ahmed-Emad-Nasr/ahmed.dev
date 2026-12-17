/*
 * ═══ components/ui/CornerMarks.tsx — four small corner brackets ═══
 * Put inside a card that is `relative`: draws a thin red "L" in each corner
 * (the contact form and the donations card share it). Plain markup, no JS.
 */

export default function CornerMarks() {
  const mark = "pointer-events-none absolute h-3 w-3 border-primary/60 dark:border-[#ff2bd6]";
  return (
    <>
      <span aria-hidden="true" className={`${mark} -left-px -top-px border-l-2 border-t-2`} />
      <span aria-hidden="true" className={`${mark} -right-px -top-px border-r-2 border-t-2`} />
      <span aria-hidden="true" className={`${mark} -bottom-px -left-px border-b-2 border-l-2`} />
      <span aria-hidden="true" className={`${mark} -bottom-px -right-px border-b-2 border-r-2`} />
    </>
  );
}
