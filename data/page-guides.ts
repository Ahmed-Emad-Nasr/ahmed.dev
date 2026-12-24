/*
 * ═══ data/page-guides.ts — the short "what's on this page" note ═══
 *
 * components/layout/PageGuide.tsx shows one small note, bottom left (bottom
 * right on Arabic pages), a moment after a page opens: what the page holds
 * and how to use it. Once per kind of page per browser.
 *
 * TO EDIT: change the text. TO ADD A PAGE: add a { match, … } entry —
 *   match → the page's address without /ahmed.dev: "/training", or ending
 *           in "/*" for every page under it: "/videos/*" (first match wins)
 *   id    → remembers it was shown; change it to show an edited note again
 *   titleAr, textAr → the same note on the Arabic page (/ar/…)
 * A page without an entry shows no note.
 */

import { langOf } from "@/lib/i18n";

type Entry = { match: string; id: string; title: string; text: string; titleAr: string; textAr: string };
export type PageGuide = { id: string; title: string; text: string; ar: boolean };

const PAGE_GUIDES: Entry[] = [
  {
    match: "/",
    id: "home",
    title: "Welcome",
    text: "Everything about me on one page: projects, services, experience and how to reach me. My path, my running and what people wrote are on the Journey page.",
    titleAr: "أهلًا بك",
    textAr: "كل شيء عني في صفحة واحدة: المشاريع والخدمات والخبرات وطرق التواصل. مسيرتي والجري وما كتبه الناس عني في صفحة المسيرة.",
  },
  {
    match: "/blog",
    id: "blog",
    title: "The case library",
    text: "My investigations and labs. Search or filter them and open any case for the full report — plus the ATT&CK map, my detection rules and an alert you can triage yourself.",
    titleAr: "مكتبة القضايا",
    textAr: "تحقيقاتي ومختبراتي. ابحث فيها أو صفّها وافتح أي قضية لتقرأ التقرير الكامل، ومعها خريطة ATT&CK وقواعد الكشف التي كتبتها وتنبيه تفرزه بنفسك.",
  },
  {
    match: "/blog/*",
    id: "case",
    title: "One case, start to finish",
    text: "The goal and the result first, in plain words. Then the timeline, the evidence, the ATT&CK techniques and how to prevent it.",
    titleAr: "قضية من البداية إلى النهاية",
    textAr: "الهدف والنتيجة أولًا بكلمات بسيطة، ثم الخط الزمني والأدلة وأساليب ATT&CK وكيفية منع التكرار.",
  },
  {
    match: "/attack",
    id: "attack",
    title: "MITRE ATT&CK",
    text: "Every attacker technique my cases show, grouped by tactic. Open one to see the cases behind it.",
    titleAr: "MITRE ATT&CK",
    textAr: "كل أسلوب هجوم ظهر في قضاياي، مرتبًا حسب المرحلة. افتح أي أسلوب لترى القضايا المرتبطة به.",
  },
  {
    match: "/attack/*",
    id: "technique",
    title: "One ATT&CK technique",
    text: "What it is, every case where it showed up, the tools that caught it and the techniques that came with it.",
    titleAr: "أسلوب من ATT&CK",
    textAr: "ما هو، وكل قضية ظهر فيها، والأدوات التي كشفته، والأساليب التي جاءت معه.",
  },
  {
    match: "/writeups/*",
    id: "writeups",
    title: "Platform write-ups",
    text: "Every write-up from this platform, newest first, with the topics, techniques and tools they cover.",
    titleAr: "تقارير المنصة",
    textAr: "كل التقارير من هذه المنصة، الأحدث أولًا، مع الموضوعات والأساليب والأدوات التي تغطيها.",
  },
  {
    match: "/videos",
    id: "videos",
    title: "My videos",
    text: "All my YouTube videos. Open one to watch it with a summary of what it covers and the key terms explained.",
    titleAr: "الفيديوهات",
    textAr: "كل فيديوهاتي على YouTube. افتح أي فيديو لتشاهده مع ملخص لمحتواه وشرح للمصطلحات المهمة.",
  },
  {
    match: "/videos/*",
    id: "video",
    title: "One video",
    text: "Press Play to watch. Below it: what the video covers, the key terms in plain words and cases on the same topic.",
    titleAr: "فيديو واحد",
    textAr: "اضغط على زر التشغيل للمشاهدة. تحته: ما يغطيه الفيديو، والمصطلحات بكلمات بسيطة، وقضايا في الموضوع نفسه.",
  },
  {
    match: "/teaching",
    id: "teaching",
    title: "Teaching",
    text: "What I teach at AMIT Learning and NTI: the diploma, the numbers and what my students wrote about it.",
    titleAr: "التدريس",
    textAr: "ما أدرّسه في AMIT والمعهد القومي للاتصالات: الدبلومة والأرقام وآراء الطلاب.",
  },
  {
    match: "/training",
    id: "training",
    title: "Training for your team",
    text: "Who it is for, three ways to take it, the diploma module by module — and a button that writes the request for you.",
    titleAr: "تدريب فريقك",
    textAr: "لمن هذا التدريب، وثلاث طرق لأخذه، ووحدات الدبلومة — وزر يكتب لك طلب التدريب.",
  },
  {
    match: "/certificates",
    id: "certificates",
    title: "Certificates",
    text: "Every certificate, sorted by type. Tap the scan to see it full size, or open a card for every detail and the issuer's verification link.",
    titleAr: "الشهادات",
    textAr: "كل شهاداتي مرتّبة حسب النوع. اضغط على الوثيقة لتراها بالحجم الكامل، أو افتح البطاقة لكل التفاصيل ورابط التحقق.",
  },
  {
    match: "/certificates/*",
    id: "certificate",
    title: "One certificate",
    text: "The full scan, every detail printed on it, what it covers, and — where the issuer offers one — the link to verify it.",
    titleAr: "شهادة واحدة",
    textAr: "الوثيقة كاملة، وكل ما هو مكتوب عليها، وما تغطيه، ورابط التحقق منها إن كانت الجهة توفره.",
  },
  {
    match: "/labs",
    id: "labs",
    title: "The home labs",
    text: "Every lab I built to practise on, each with its diagram. The moving dashes show which way the data flows; the list at the top jumps to each lab.",
    titleAr: "المختبرات المنزلية",
    textAr: "كل مختبر بنيته للتدريب ومعه رسمه. الخطوط المتحركة توضح اتجاه حركة البيانات، والقائمة بالأعلى تنقلك إلى أي مختبر.",
  },
  {
    match: "/journey",
    id: "journey",
    title: "The journey",
    text: "My path year by year, the platforms I train on, what people I worked with wrote, and the track. Open any item for its own page with every detail.",
    titleAr: "المسيرة",
    textAr: "طريقي عامًا بعد عام، والمنصات التي أتدرب عليها، وما كتبه من عملت معهم، والجري. افتح أي عنصر لصفحته الكاملة.",
  },
  {
    match: "/journey/*",
    id: "journey-item",
    title: "One step of the journey",
    text: "Everything about it: the details, the roles behind it with every bullet, the certificates and the photos — each opens its own page.",
    titleAr: "خطوة من المسيرة",
    textAr: "كل ما يخصها: التفاصيل والوظائف والشهادات والصور، وكل منها يفتح صفحته.",
  },
  {
    match: "/gallery",
    id: "gallery",
    title: "Gallery",
    text: "Photos from my classes, the GDG bootcamp, the Banque Misr internship and my races — each says what it is, when and where. Tap one to see it full size.",
    titleAr: "معرض الصور",
    textAr: "صور من محاضراتي ومعسكر GDG وتدريب بنك مصر وسباقاتي — مع كل صورة ما هي ومتى وأين. اضغط على أي صورة لتراها بالحجم الكامل.",
  },
  {
    match: "/cv",
    id: "cv",
    title: "My CV",
    text: "The same as the PDF, as a page you can read and search. The PDF download is at the top.",
    titleAr: "السيرة الذاتية",
    textAr: "محتوى ملف PDF نفسه كصفحة تقرؤها وتبحث فيها. زر تحميل PDF بالأعلى.",
  },
  {
    match: "/projects/*",
    id: "tool",
    title: "One of my tools",
    text: "What it does, how to install and run it, and a sample of what it prints. The code is on GitHub.",
    titleAr: "أداة من أدواتي",
    textAr: "ما تفعله، وكيف تثبّتها وتشغّلها، ونموذج من مخرجاتها. الكود على GitHub.",
  },
];

/** The note for an address in its own language, or undefined (the first entry that matches) */
export function guideFor(path: string): PageGuide | undefined {
  const ar = langOf(path) === "ar";
  const clean = (ar ? path.slice(3) : path).replace(/\/+$/, "") || "/";
  const found = PAGE_GUIDES.find((g) =>
    g.match.endsWith("/*") ? clean.startsWith(g.match.slice(0, -1)) && clean.length > g.match.length - 1 : clean === g.match,
  );
  if (!found) return undefined;
  return ar ? { id: `ar-${found.id}`, title: found.titleAr, text: found.textAr, ar } : { id: found.id, title: found.title, text: found.text, ar };
}

/* The note an Arabic reader gets once on an English page, with a button to
   the same page in Arabic (components/layout/PageGuide.tsx) */
export const ARABIC_OFFER: PageGuide = {
  id: "in-arabic",
  title: "الموقع متاح بالعربية",
  text: "يمكنك قراءة هذه الصفحة وكل صفحات الموقع بالعربية، والتبديل في أي وقت من الزر أعلى الصفحة.",
  ar: true,
};
