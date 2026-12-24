/*
 * scripts/og/generate-case-og.mjs — one share card per case, and per page.
 *
 * Renders a 1200×630 card per case in the site's style (category, title,
 * verdict, severity, ATT&CK ids) into public/og/cases/<id>.jpg; the case
 * page uses it when the file exists. Also one card for each of /blog,
 * /teaching, /certificates, /gallery and /journey (the page's name and its real counts, from the
 * data files) into public/og/pages/<page>.jpg, used by lib/og.ts — and the
 * Arabic ones (AR_PAGES: /ar, /ar/blog …) into public/og/pages/ar-<page>.jpg.
 *
 *   npm run og:cases              only cards whose case changed (part of npm run prepare:assets)
 *   npm run og:cases -- --force   redraw every card
 *
 * A manifest (scripts/og/case-og.manifest.json) keeps a hash of each card's
 * HTML, so a run redraws only what changed and deletes cards of removed cases.
 *
 * Reads the TypeScript config with the TypeScript compiler, so it needs no
 * build step; renders with the Playwright Chromium already in the toolchain.
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.log("og:cases skipped: needs Playwright —  npm install && npx playwright install chromium");
  process.exit(0);
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/* Minimal CommonJS loader for the data's .ts files ("./x" and "@/x" imports) */
const tsFile = (base) => (existsSync(`${base}.ts`) ? `${base}.ts` : `${base}.tsx`);
function load(file) {
  const out = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", "process", out)(
    (p) =>
      p.startsWith(".") ? load(tsFile(resolve(dirname(file), p)))
      : p.startsWith("@/") ? load(tsFile(join(ROOT, p.slice(2))))
      : require(p),
    mod,
    mod.exports,
    process,
  );
  return mod.exports;
}

const cfg = join(ROOT, "data");
const { caseEvidenceLibrary } = load(join(cfg, "cases.ts"));
const { caseDetails } = load(join(cfg, "case-details.ts"));
const { caseAttackMapping, coveredTechniqueCount } = load(join(cfg, "attack.ts"));
const { blogYoutubeVideos, blogYoutubePlaylists } = load(join(cfg, "youtube.ts"));
const { CV } = load(join(cfg, "cv.ts"));
const { DIPLOMA, TEACHING_STATS } = load(join(cfg, "teaching.ts"));
const { AUDIENCE, AUDIENCE_LABEL } = load(join(ROOT, "lib", "shared.ts"));
const { STUDENT_FEEDBACK } = load(join(cfg, "testimonials.ts"));
const { PROFESSIONAL_CERTIFICATION_COUNT } = load(join(cfg, "certifications.ts"));
const { CERTIFICATES } = load(join(cfg, "certificates.ts"));
const { GALLERY_PHOTOS } = load(join(cfg, "gallery-photos.ts"));
const { PATH, ATHLETICS } = load(join(cfg, "about.ts"));
const { RECOMMENDATIONS } = load(join(cfg, "testimonials.ts"));
const { PLATFORM_IDS } = load(join(cfg, "journey-index.ts"));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* Fonts inlined as data URIs: a page set with setContent() cannot load file:// fonts */
const font = (f) => `data:font/woff2;base64,${readFileSync(join(ROOT, "scripts/og/fonts", f)).toString("base64")}`;

const html = (c) => {
  const d = caseDetails[c.id] ?? {};
  const ids = (caseAttackMapping[c.id] ?? []).slice(0, 5);
  const size = c.title.length > 90 ? 40 : c.title.length > 70 ? 46 : c.title.length > 48 ? 54 : c.title.length > 30 ? 64 : 76;
  const sev = d.severity ? `<div class="sev sev-${d.severity.toLowerCase()}">${esc(d.severity)}</div>` : "";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Dela;src:url(${font("dela-gothic-one.woff2")})}
@font-face{font-family:Mono;src:url(${font("jetbrains-mono-latin.woff2")});font-weight:100 800}
@font-face{font-family:Outfit;src:url(${font("outfit-latin.woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#080808;color:#fff;font-family:Outfit;position:relative;overflow:hidden}
.top{position:absolute;top:0;left:0;right:0;height:4px;background:#BC002D}
.side{position:absolute;left:0;top:0;bottom:0;width:6px;background:linear-gradient(#BC002D,transparent)}
.sun{position:absolute;right:-120px;top:-80px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,rgba(188,0,45,.2) 0%,transparent 65%)}
.wrap{position:absolute;left:80px;top:72px;right:80px}
.badge{display:inline-flex;gap:14px;align-items:center;padding:10px 16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03);font-family:Mono;font-size:15px;font-weight:700;letter-spacing:.25em;color:#a0a0a0;text-transform:uppercase}
.dot{width:10px;height:10px;background:#BC002D}
h1{margin-top:30px;font-family:Dela;font-size:${size}px;line-height:.98;letter-spacing:-.03em;text-transform:uppercase;max-width:1000px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
.verdict{margin-top:28px;display:flex;gap:14px;align-items:baseline;font-size:24px;color:rgba(255,255,255,.82);max-width:900px}
.verdict span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.verdict b{font-family:Mono;font-size:13px;letter-spacing:.3em;color:#BC002D;flex-shrink:0}
.ids{margin-top:22px;display:flex;gap:10px;flex-wrap:wrap}
.ids span{padding:6px 10px;border:1px solid rgba(255,215,0,.35);font-family:Mono;font-size:15px;font-weight:700;color:#FFD700}
.sev{position:absolute;right:80px;top:72px;padding:10px 18px;font-family:Mono;font-size:16px;font-weight:800;letter-spacing:.3em;text-transform:uppercase;border:1px solid}
.sev-critical{color:#ff4d6d;border-color:#BC002D;background:rgba(188,0,45,.15)}
.sev-high{color:#FFD700;border-color:rgba(255,215,0,.5);background:rgba(255,215,0,.08)}
.sev-medium,.sev-low{color:#38bdf8;border-color:rgba(56,189,248,.4);background:rgba(56,189,248,.08)}
.foot{position:absolute;left:80px;right:80px;bottom:52px;display:flex;justify-content:space-between;align-items:center;font-family:Mono;font-size:16px;letter-spacing:.22em;color:rgba(255,255,255,.45);text-transform:uppercase}
.mark{font-family:Dela;font-size:30px;letter-spacing:-.02em;color:#fff}.mark i{color:#BC002D;font-style:normal}
</style></head><body><div class="sun"></div><div class="top"></div><div class="side"></div>
<div class="wrap">
<div class="badge"><span class="dot"></span>${esc(c.category)} · ${esc(c.platform)}</div>
<h1>${esc(c.title)}</h1>
${d.verdict ? `<div class="verdict"><b>VERDICT</b><span>${esc(d.verdict)}</span></div>` : ""}
${ids.length ? `<div class="ids">${ids.map((i) => `<span>${esc(i)}</span>`).join("")}</div>` : ""}
</div>${sev}
<div class="foot"><span class="mark">AE<i>.</i> <span style="font-family:Mono;font-size:16px;letter-spacing:.22em;color:rgba(255,255,255,.55)">Ahmed Emad Nasr</span></span><span>${esc(c.type)} · case library</span></div>
</body></html>`;
};

/* ─── Page cards: /blog, /teaching, /certificates, /gallery, /journey … ─── */
/* Same count as the ATT&CK section on /blog (parent techniques) */
const techniqueCount = coveredTechniqueCount();
/* Each page: its words, its colour and its own photo (scripts/og/portrait-*.webp —
   the photos with their background removed). photo: width / left / top in px
   on the 1200×630 card. */
const PAGES = [
  {
    id: "blog",
    badge: "Case library · blog",
    title: "Blog.",
    line: "Cybersecurity case studies",
    sub: "SOC · DFIR · Malware analysis · Detection",
    chips: [`${caseEvidenceLibrary.length} cases`, `${techniqueCount} ATT&CK techniques`, `${blogYoutubeVideos.length} videos`],
    accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)",
    photo: { file: "portrait-sitting.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "teaching",
    badge: "Instructor · AMIT · NTI",
    title: "Teaching.",
    line: "Cybersecurity instructor",
    sub: "The 160-hour SOC & Cybersecurity Diploma",
    chips: [`${DIPLOMA.hours}h diploma`, `${TEACHING_STATS[0].value} students`, `${STUDENT_FEEDBACK.length} student notes`],
    accent: "#0e7490", ink: "#38bdf8", glow: "rgba(56,189,248,.30)",
    photo: { file: "portrait-grey.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "certificates",
    badge: "Certificates · proof",
    title: "Certificates.",
    line: "Certificates & degree",
    sub: "Every original document, with how to verify it",
    chips: [`${PROFESSIONAL_CERTIFICATION_COUNT} certifications`, `${CERTIFICATES.length} documents`, `${CERTIFICATES.filter((c) => c.verifyUrl).length} verifiable`],
    accent: "#a16207", ink: "#facc15", glow: "rgba(250,204,21,.25)",
    /* A passport-style photo: cut off at the shoulders, so its sides fade too */
    photo: { file: "portrait-formal.webp", width: 430, left: 690, top: 70, fadeSides: true },
  },
  {
    id: "gallery",
    badge: "Photos · classes · races",
    title: "Gallery.",
    line: "Life outside the documents",
    sub: "Teaching, events, the internship and the track",
    chips: [`${GALLERY_PHOTOS.length} photos`, `${GALLERY_PHOTOS.filter((p) => p.source).length} official posts`],
    accent: "#a16207", ink: "#facc15", glow: "rgba(250,204,21,.25)",
    /* A passport-style photo: cut off at the shoulders, so its sides fade too */
    photo: { file: "portrait-formal.webp", width: 430, left: 690, top: 70, fadeSides: true },
  },
  {
    id: "journey",
    badge: "Path · platforms · the track",
    title: "Journey.",
    line: "Beyond the CV",
    sub: "Year by year, where I train, what people wrote",
    chips: [`${PATH.length} milestones`, `${PLATFORM_IDS.length} platforms`, `${RECOMMENDATIONS.length} recommendations`, `${ATHLETICS.length} sports`],
    accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)",
    photo: { file: "portrait-grey.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "cv",
    badge: "Curriculum vitae",
    title: "CV.",
    line: "Information Security Officer",
    sub: "GRC · SOC · DFIR · IAM · Instructor",
    chips: ["eJPT · CCNA", `${CV.certifications.length} certifications`, `${caseEvidenceLibrary.length} case studies`],
    accent: "#0e7490", ink: "#38bdf8", glow: "rgba(56,189,248,.30)",
    photo: { file: "portrait-cutout.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "videos",
    badge: "YouTube · @AhmedEmadNasr-0x3omda",
    title: "Videos.",
    line: "Cybersecurity, explained",
    sub: "SOC · Wazuh · Malware · Networking · GRC",
    chips: [`${AUDIENCE.youtubeVideos} videos`, `${AUDIENCE_LABEL.youtubeSubscribers} subscribers`, `${AUDIENCE_LABEL.youtubeViews} views`],
    accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)",
    photo: { file: "portrait-grey.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "attack",
    badge: "MITRE ATT&CK · from my cases",
    title: "ATT&CK.",
    line: "Techniques I have seen",
    sub: "Each one with the cases that show it",
    chips: [`${techniqueCount} techniques`, `${Object.keys(caseAttackMapping).length} cases mapped`, "Enterprise v19"],
    accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)",
    photo: { file: "portrait-cutout.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "writeups",
    badge: "Write-ups · step by step",
    title: "Write-ups.",
    line: "Labs, solved and explained",
    sub: "TryHackMe · PortSwigger · LetsDefend",
    chips: ["TryHackMe", "PortSwigger", "LetsDefend"].map((p) => `${caseEvidenceLibrary.filter((c) => c.platform === p).length} ${p}`),
    accent: "#0e7490", ink: "#38bdf8", glow: "rgba(56,189,248,.30)",
    photo: { file: "portrait-sitting.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "tools",
    badge: "Open source · GitHub",
    title: "Tools.",
    line: "Security tools I wrote",
    sub: "3OMDA CyberSuite · WebP Converter",
    chips: ["Python", "Open source", "How to run them"],
    accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)",
    photo: { file: "portrait-grey.webp", width: 1000, left: 400, top: -6 },
  },
  /* One card per tool page (/projects/<id>): id = "tool-" + the id in data/tools.ts */
  {
    id: "tool-cyber-defense-academy",
    badge: "Live platform · free · offline",
    title: "SOC Dojo.",
    line: "A SOC you can train in",
    sub: "Cyber Defense Academy · SentinelDesk",
    chips: ["944 alerts", "SIEM · EDR · SOAR", "Works offline"],
    accent: "#0e7490", ink: "#38bdf8", glow: "rgba(56,189,248,.30)",
    photo: { file: "portrait-cutout.webp", width: 1000, left: 470, top: -6 },
  },
  {
    id: "tool-cybersuite",
    badge: "Open-source tool · Python",
    title: "CyberSuite.",
    line: "PDF malware triage",
    sub: "Static PDF analysis · IOCs · threat-intel lookups",
    chips: ["Risk score", "VirusTotal · OTX", "Reports"],
    accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)",
    photo: { file: "portrait-cutout.webp", width: 1000, left: 470, top: -6 },
  },
  {
    id: "tool-webp-converter",
    badge: "Open-source tool · Python",
    title: "WebP.",
    line: "Images, lighter",
    sub: "3omda WebP Converter & Compressor",
    chips: ["JPG · PNG · GIF → WebP", "Batch + CLI", "Keeps quality"],
    accent: "#0e7490", ink: "#38bdf8", glow: "rgba(56,189,248,.30)",
    photo: { file: "portrait-grey.webp", width: 1000, left: 400, top: -6 },
  },
  {
    id: "training",
    badge: "Training · for teams",
    title: "Training.",
    line: "Cybersecurity for your team",
    sub: "SOC & Cybersecurity Diploma · English / Arabic",
    chips: [`${DIPLOMA.hours}h diploma`, `${TEACHING_STATS[0].value} students`, "On site · online"],
    accent: "#a16207", ink: "#facc15", glow: "rgba(250,204,21,.25)",
    photo: { file: "portrait-formal.webp", width: 430, left: 690, top: 70, fadeSides: true },
  },
];

/* ─── The Arabic pages (/ar/…): the same card, mirrored, in Cairo ─── */
const red = { accent: "#BC002D", ink: "#ff2d55", glow: "rgba(188,0,45,.35)" };
const blue = { accent: "#0e7490", ink: "#38bdf8", glow: "rgba(56,189,248,.30)" };
const gold = { accent: "#a16207", ink: "#facc15", glow: "rgba(250,204,21,.25)" };
const students = TEACHING_STATS[0].value.replace(/\+$/, "");
const AR_PAGES = [
  {
    id: "ar-home", badge: "أمن المعلومات", title: "البورتفوليو", line: "مسؤول أمن معلومات ومدرب",
    sub: "GRC · SOC · DFIR · IAM",
    chips: [`${caseEvidenceLibrary.length} قضية موثقة`, `${PROFESSIONAL_CERTIFICATION_COUNT} شهادات احترافية`, `أكثر من ${students} طالب`],
    ...red, photo: { file: "portrait-cutout.webp", width: 1000, left: -200, top: -6 },
  },
  {
    id: "ar-blog", badge: "المدونة · مكتبة القضايا", title: "القضايا", line: "تحقيقات أمن سيبراني مشروحة",
    sub: "SOC · DFIR · تحليل البرمجيات الخبيثة",
    chips: [`${caseEvidenceLibrary.length} قضية`, `${techniqueCount} أسلوب ATT&CK`, `${blogYoutubeVideos.length} فيديو`],
    ...red, photo: { file: "portrait-sitting.webp", width: 1000, left: -200, top: -6 },
  },
  {
    id: "ar-teaching", badge: "مدرب · AMIT · NTI", title: "التدريس", line: "مدرب أمن سيبراني",
    sub: `دبلومة SOC والأمن السيبراني · ${DIPLOMA.hours} ساعة`,
    chips: [`أكثر من ${students} طالب`, `${STUDENT_FEEDBACK.length} رأيًا مكتوبًا`],
    ...blue, photo: { file: "portrait-grey.webp", width: 1000, left: -200, top: -6 },
  },
  {
    id: "ar-training", badge: "تدريب · للشركات والجهات", title: "درّب فريقك", line: "أمن سيبراني لفريقك",
    sub: "بالعربية أو الإنجليزية · حضوريًا أو أونلاين",
    chips: [`دبلومة ${DIPLOMA.hours} ساعة`, `أكثر من ${students} طالب`],
    ...gold, photo: { file: "portrait-formal.webp", width: 430, left: 80, top: 70, fadeSides: true },
  },
  {
    id: "ar-certificates", badge: "الشهادات · الإثبات", title: "الشهادات", line: "كل وثيقة أصلية",
    sub: "مع طريقة التحقق منها",
    chips: [`${PROFESSIONAL_CERTIFICATION_COUNT} شهادات احترافية`, `${CERTIFICATES.length} وثيقة`],
    ...gold, photo: { file: "portrait-formal.webp", width: 430, left: 80, top: 70, fadeSides: true },
  },
  {
    id: "ar-journey", badge: "الطريق · المنصات · المضمار", title: "المسيرة", line: "ما وراء السيرة الذاتية",
    sub: "عامًا بعد عام",
    chips: [`${PATH.length} محطات`, `${PLATFORM_IDS.length} منصات تدريب`],
    ...red, photo: { file: "portrait-grey.webp", width: 1000, left: -200, top: -6 },
  },
];

const photo = (f) => `data:image/webp;base64,${readFileSync(join(ROOT, "scripts/og", f)).toString("base64")}`;
/* The page word as large as it fits in the left half */
const titleSize = (t) => (t.length <= 5 ? 128 : t.length <= 8 ? 100 : t.length <= 10 ? 88 : t.length <= 11 ? 76 : 60);

const pageHtml = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Dela;src:url(${font("dela-gothic-one.woff2")})}
@font-face{font-family:Mono;src:url(${font("jetbrains-mono-latin.woff2")});font-weight:100 800}
@font-face{font-family:Outfit;src:url(${font("outfit-latin.woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#080808;color:#fff;font-family:Outfit;position:relative;overflow:hidden}
.top{position:absolute;top:0;left:0;right:0;height:5px;background:linear-gradient(90deg,${p.accent},${p.ink})}
.halo{position:absolute;left:560px;top:-10px;width:660px;height:660px;border-radius:50%;background:radial-gradient(circle,${p.glow} 0%,transparent 68%)}
.sun{position:absolute;left:650px;top:75px;width:490px;height:490px;border-radius:50%;
  background:radial-gradient(circle at 50% 42%,${p.ink} 0%,${p.accent} 40%,rgba(0,0,0,.55) 66%,transparent 72%);opacity:.92}
.ring{position:absolute;left:615px;top:40px;width:560px;height:560px;border-radius:50%;border:1px dashed rgba(255,255,255,.14)}
.photo{position:absolute;left:${p.photo.left}px;top:${p.photo.top}px;width:${p.photo.width}px;height:auto;
  -webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 84%,transparent 99%)${p.photo.fadeSides ? ",linear-gradient(90deg,transparent 0%,#000 14%,#000 86%,transparent 100%)" : ""};
  -webkit-mask-composite:source-in;mask-composite:intersect;
  filter:drop-shadow(0 0 1px rgba(255,255,255,.35)) drop-shadow(-14px 0 34px ${p.glow})}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#080808 0%,#080808 42%,rgba(8,8,8,.85) 51%,rgba(8,8,8,0) 62%)}
.wrap{position:absolute;left:72px;top:64px;width:600px}
.badge{display:inline-flex;gap:12px;align-items:center;padding:10px 16px;border:1px solid rgba(255,255,255,.14);background:rgba(8,8,8,.7);font-family:Mono;font-size:14px;font-weight:700;letter-spacing:.26em;color:#b5b5b5;text-transform:uppercase}
.dot{width:9px;height:9px;background:${p.ink};box-shadow:0 0 12px ${p.ink}}
.kicker{margin-top:30px;font-family:Dela;font-size:42px;letter-spacing:-.02em;text-transform:uppercase}
h1{margin-top:4px;font-family:Dela;font-size:${titleSize(p.title)}px;line-height:.95;letter-spacing:-.04em;text-transform:uppercase;color:transparent;-webkit-text-stroke:3px ${p.ink}}
.line{margin-top:22px;display:flex;align-items:center;gap:14px;font-family:Mono;font-size:21px;font-weight:800;letter-spacing:.2em;color:#FFD700;text-transform:uppercase}
.line:before{content:"";width:34px;height:2px;background:#FFD700}
.sub{margin-top:10px;font-family:Mono;font-size:14.5px;font-weight:600;letter-spacing:.14em;color:rgba(255,255,255,.62);text-transform:uppercase}
.chips{margin-top:24px;display:flex;gap:10px;flex-wrap:wrap}
.chips span{padding:8px 13px;border:1px solid rgba(56,189,248,.45);background:rgba(8,20,28,.85);font-family:Mono;font-size:15px;font-weight:700;color:#8fdcff}
.foot{position:absolute;left:72px;bottom:40px;display:flex;align-items:center;gap:18px;font-family:Mono;font-size:15px;letter-spacing:.2em;color:rgba(255,255,255,.5);text-transform:uppercase}
.mark{font-family:Dela;font-size:30px;letter-spacing:-.02em;color:#fff}.mark i{color:#BC002D;font-style:normal}
.bar{width:1px;height:22px;background:rgba(255,255,255,.2)}
</style></head><body><div class="halo"></div><div class="sun"></div><div class="ring"></div>
<img class="photo" src="${photo(p.photo.file)}" alt="">
<div class="fade"></div><div class="top"></div>
<div class="wrap">
<div class="badge"><span class="dot"></span>${esc(p.badge)}</div>
<div class="kicker">Ahmed Emad Nasr</div>
<h1>${esc(p.title)}</h1>
<div class="line">${esc(p.line)}</div>
<div class="sub">${esc(p.sub)}</div>
<div class="chips">${p.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div>
</div>
<div class="foot"><span class="mark">AE<i>.</i></span><span class="bar"></span><span>Information Security Officer</span></div>
</body></html>`;

/* The Arabic card: portrait on the left, words on the right. Arabic letters
   join, so the title is solid (no outline) and nothing has letter-spacing. */
const appFont = (f) => `data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts", f)).toString("base64")}`;
const arabicHtml = (p) =>
  pageHtml(p)
    .replace("<html>", '<html lang="ar">')
    .replace("</style>", `
@font-face{font-family:Cairo;src:url(${appFont("cairo-arabic.woff2")});font-weight:200 1000;unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:Cairo;src:url(${appFont("cairo-latin.woff2")});font-weight:200 1000;unicode-range:U+0000-00FF,U+2000-206F}
.halo{left:-20px}.sun{left:60px}.ring{left:25px}
.fade{background:linear-gradient(270deg,#080808 0%,#080808 42%,rgba(8,8,8,.85) 51%,rgba(8,8,8,0) 62%)}
.wrap{left:auto;right:72px;direction:rtl;text-align:right}
.wrap *{font-family:Cairo!important;letter-spacing:0!important}
.badge{font-size:19px}.kicker{font-size:44px;font-weight:900;margin-top:22px}
h1{font-size:${p.title.length <= 7 ? 104 : 88}px;font-weight:900;line-height:1.2;color:${p.ink};-webkit-text-stroke:0;margin-top:0}
.line{font-size:30px;margin-top:10px}.sub{font-size:21px;margin-top:4px}.chips span{font-size:20px}
.foot{left:auto;right:72px;bottom:30px;flex-direction:row-reverse}
</style>`)
    .replace("Ahmed Emad Nasr</div>", "أحمد عماد نصر</div>");

const out = join(ROOT, "public/og/cases");
const pagesOut = join(ROOT, "public/og/pages");
mkdirSync(pagesOut, { recursive: true });
mkdirSync(out, { recursive: true });
const MANIFEST = join(ROOT, "scripts/og/case-og.manifest.json");
const force = process.argv.includes("--force");
let manifest = {};
try { manifest = JSON.parse(readFileSync(MANIFEST, "utf8")); } catch { /* first run */ }

const todo = [];
const next = {};
for (const c of caseEvidenceLibrary) {
  const doc = html(c);
  const hash = createHash("sha1").update(doc).digest("hex");
  next[c.id] = hash;
  if (force || manifest[c.id] !== hash || !existsSync(join(out, `${c.id}.jpg`))) todo.push({ path: join(out, `${c.id}.jpg`), doc });
}
for (const p of [...PAGES, ...AR_PAGES]) {
  const doc = p.id.startsWith("ar-") ? arabicHtml(p) : pageHtml(p);
  const key = `page:${p.id}`;
  const hash = createHash("sha1").update(doc).digest("hex");
  next[key] = hash;
  const path = join(pagesOut, `${p.id}.jpg`);
  if (force || manifest[key] !== hash || !existsSync(path)) todo.push({ path, doc });
}

/* Cards for cases that no longer exist */
let removed = 0;
for (const f of readdirSync(out)) {
  if (f.endsWith(".jpg") && !(f.slice(0, -4) in next)) { rmSync(join(out, f)); removed++; }
}

if (todo.length) {
  let browser;
  try {
    browser = await chromium.launch();
  } catch {
    console.log("og:cases skipped: Playwright's Chromium isn't installed —  npx playwright install chromium");
    process.exit(0);
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const { path, doc } of todo) {
    await page.setContent(doc, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path, type: "jpeg", quality: 86 });
  }
  await browser.close();
}
writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + "\n");
console.log(`share cards: ${todo.length} drawn · ${Object.keys(next).length - todo.length} unchanged · ${removed} removed → public/og/cases/ and public/og/pages/`);
