/*
 * Everything the home page renders, in the shape data/types.ts describes.
 * Read by client components, so it must not import cases.ts or attack.ts
 * (numbers from the case library live in live-copy.ts, server-only). A
 * component that shows only ONE small part imports that part's own file
 * (data/contributions.ts, data/languages.ts) — importing PORTFOLIO_DATA sends
 * the browser everything in it, the experience and project lists included.
 *
 * ═══ data/portfolio-data.ts — PORTFOLIO_DATA: most of the home page's content ═══
 *
 *   Part of PORTFOLIO_DATA      What it fills
 *   ──────────────────────────  ──────────────────────────────────────────────
 *   profile                     name, roles, contact, hero tagline — edited in
 *                               data/profile.ts (kept apart so the first load
 *                               does not download the lists below)
 *   experience                  the Experience cards (built from data/experience.ts
 *                               + ROLE_INTRO + ROLE_PROOF below)
 *   work                        the project cards (#work) — the `work` array below
 *   languages                   from data/languages.ts (via data/contributions.ts)
 *   contributions               the open-source contribution cards —
 *                               edited in data/contributions.ts
 *
 * HOW TO ADD A PROJECT: copy an entry of `work` below — fields are the
 * WorkItem type in data/types.ts (id, title, type: "lab" | "tool" |
 * "research" | "platform", tagline, problem, role, stack, platform, status,
 * year, metrics, links { github, live, demo, caseStudy, docs }).
 *   docs → the tool's own page on this site (/projects/<id>, data/tools.ts)
 */

import type { Experience, PortfolioData, WorkItem } from "@/data/types";
import { knowledgeEducationItems } from "@/data/experience";
import { CONTRIBUTIONS, SPOKEN_LANGUAGES } from "@/data/contributions";
import { certificatePagePath } from "@/data/certificate-paths";
import { GITHUB_USERNAME, normalizePublicHref } from "@/lib/shared";
import { PROFILE } from "@/data/profile";

/* "2026-02-01" → "Feb 2026" */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthYear = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1]} ${y}`;
};

/* ── Experience ─────────────────────────────────────────────────────────── */

/* Proof per role: the certificate's own page (/certificates/<slug>,
   data/certificates.ts), and the case-library view of the work done there */
const cert = (slug: string) => normalizePublicHref(certificatePagePath(slug));
const ROLE_PROOF: Record<string, Pick<Experience, "proof" | "cases">> = {
  "AMIT Learning": { proof: { label: "CCEP educator certificate", href: cert("ccep-certified-cybersecurity-educator-professional") } },
  "Banque Misr": { proof: { label: "Internship certificate", href: cert("banque-misr-rowad-information-security-summer-training") } },
  "Digital Egypt Pioneers Initiative (DEPI)": {
    proof: { label: "DEPI IR certificate", href: cert("depi-cyber-security-incident-response-analyst") },
    cases: { label: "LetsDefend investigations", params: { q: "LetsDefend" } },
  },
  "Information Technology Institute (ITI)": {
    proof: { label: "ITI bootcamp certificate", href: cert("iti-universities-pentesting-bootcamp-2025") },
    cases: { label: "PortSwigger & ITI labs", params: { q: "PortSwigger" } },
  },
  Huawei: { proof: { label: "HCIA-Datacom course certificate", href: cert("huawei-hcia-datacom-v1-course") } },
  "Google Developer Groups (GDG)": { proof: { label: "GDG bootcamp certificate", href: cert("gdg-on-campus-benha-bootcamp-cyber-security-technical") } },
  "Benha University": { proof: { label: "Proof of graduation", href: cert("bsc-computers-ai-benha-university-proof-of-graduation") } },
};

/* Per organisation (key = subTag in data/experience.ts): the one-line intro,
   and the city shown on its Experience card */
const ROLE_INTRO: Record<string, { intro: string; location: string }> = {
  "Tips Hindawi": {
    intro: "Heading the SOC instructor team of Edrak for AI's training and internship department — interviewing instructors, matching them to groups and running the schedule — and teaching in the SOC Internship.",
    location: "Egypt · online",
  },
  "AMIT Learning": {
    intro: "Teaching the 160-hour security track end to end — networking and Linux first, then SOC, pentest, IAM and GRC labs.",
    location: "Cairo, Egypt",
  },
  "National Telecommunication Institute (NTI)": {
    intro: "Instructing hands-on cohorts in Linux administration, enterprise networking, SOC operations and web/network VAPT.",
    location: "Cairo / Benha, Egypt",
  },
  "Banque Misr": {
    intro: "Auditing GRC (ISO 27001, PCI DSS, COBIT, SWIFT), IAM/PAM architecture and SOC/DFIR workflows inside one of Egypt's largest banks.",
    location: "Cairo, Egypt",
  },
  "Digital Egypt Pioneers Initiative (DEPI)": {
    intro: "Alert triage, DFIR investigations and Wazuh/Suricata/YARA detection engineering following NIST 800-61.",
    location: "Cairo, Egypt",
  },
  iSchool: {
    intro: "Coordinating technical coding labs, session operations and mentoring for 470+ students across DEPI and DECI programs.",
    location: "Cairo, Egypt",
  },
  "Information Technology Institute (ITI)": {
    intro: "Offensive security training: vulnerability assessment, exploitation, network pivoting, PortSwigger labs and the eJPT v2 path.",
    location: "Benha, Egypt",
  },
  Huawei: {
    intro: "Enterprise routing, switching and cloud security architectures on Huawei eNSP, earning HCIA-Datacom, HCIA-Cloud and HCCDA.",
    location: "Cairo, Egypt",
  },
  "Google Developer Groups (GDG)": {
    intro: "Delivering 35+ cybersecurity workshops and designing 10+ CTF challenges — ranked 1st among 250 instructors.",
    location: "Benha, Egypt",
  },
  IEEE: {
    intro: "C and Python programming instruction for student engineering teams building autonomous Arduino robotics projects.",
    location: "Benha, Egypt",
  },
  "Benha University": {
    intro: "B.Sc. in Computer Science (Information Security & Digital Forensics) — Distinction with Honor, GPA 3.78/4.0, Ranked 8th of 900.",
    location: "Benha, Egypt",
  },
};

/* Newest start date first, education last — the same order as the CV PDF */
const experience: Experience[] = [...knowledgeEducationItems]
  .filter((item) => !item.hidden)
  .filter((item) => item.kind !== "education" || item.subTag === "Benha University")
  .sort((a, b) => Number(a.kind === "education") - Number(b.kind === "education") || b.startDate.localeCompare(a.startDate))
  .map((item) => {
    const meta = ROLE_INTRO[item.subTag];
    const end = item.endDate ? monthYear(item.endDate) : "Present";
    return {
      company: item.subTag,
      link: item.subTagHyperlink,
      role: item.tag,
      location: meta?.location ?? (item.place || "Egypt"),
      period: `${monthYear(item.startDate)} – ${end}`,
      description: meta?.intro ?? item.desc.split("•")[0].trim(),
      details: item.desc.split("•").map((line) => line.trim()).filter(Boolean),
      kind: item.kind,
      isEducation: item.kind === "education",
      ...(ROLE_PROOF[item.subTag] ?? {}),
    };
  });

/* ── Selected work ──────────────────────────────────────────────────────── */

/* Public repositories that must NOT show under "More on GitHub" (by name,
   e.g. "old-homework"). Every other public repo without a project card below
   is listed there automatically (lib/api/github-repos.ts → getMoreRepos). */
export const HIDDEN_REPOS: string[] = [];

/* A project's GitHub repository */
const repo = (name: string) => `https://github.com/${GITHUB_USERNAME}/${name}`;

/* ═══ The project cards (#work), in display order ═══ */
const work: WorkItem[] = [
  {
    id: "cyber-defense-academy",
    title: "Cyber Defense Academy",
    type: "platform",
    tagline: "A whole company's SOC in the browser — free, and it works offline.",
    problem: "SOC students practise on alerts that reset after every lab, so they never learn that a missed alert has consequences.",
    role: "Designed and built the whole platform: SentinelDesk (alert queue, Splunk-style SIEM, EDR, email gateway, SOAR, ITSM tickets), the company's asset inventory, ADS library and risk register, the training files and the question bank.",
    stack: ["Astro", "Preact", "TypeScript", "Splunk SPL", "Sigma", "MITRE ATT&CK", "Playwright"],
    platform: "Web app (GitHub Pages, offline)",
    status: "live",
    year: "2026",
    links: { github: repo("cyber-defense-academy-framework"), live: "https://ahmed-emad-nasr.github.io/cyber-defense-academy-framework/", docs: "/projects/cyber-defense-academy" },
    metrics: ["843 alerts · 54 shifts", "13,000+ questions", "234 training files"],
    featured: true,
  },
  {
    id: "verifai-360",
    title: "VerifAI 360",
    type: "platform",
    tagline: "GRC evidence checks without the spreadsheet marathon.",
    problem: "Control mapping and gap analysis eat most of an assessment's time, and most of it is repetitive.",
    role: "Architected the platform: evidence validation, risk scoring, automated gap analysis and remediation plans.",
    stack: ["Python", "AI/LLMs", "ISO 27001", "NIST", "PCI DSS", "GDPR"],
    platform: "AI-assisted web app",
    status: "open-source",
    year: "2026",
    links: { github: repo("VerifAI360-Compliance-Framwork"), demo: "https://youtu.be/G-Ys6VuV91g" },
    metrics: ["150+ frameworks", "−30% manual effort", "+15% faster assessments"],
    featured: true,
  },
  {
    id: "soc-environment",
    title: "SOC Environment",
    type: "lab",
    tagline: "A full detection stack, built to be attacked.",
    problem: "Detections need a place where they can be written, fired and measured end to end.",
    role: "Built the lab — SIEM, NIDS, FIM and endpoint telemetry — then attacked it to tune the rules.",
    stack: ["Wazuh", "Suricata", "Zeek", "YARA", "FIM", "auditd", "Sysmon"],
    platform: "Virtual SOC",
    status: "open-source",
    year: "2025",
    links: { github: repo("SOC-Environment"), caseStudy: "/blog/soc-env-depi-r3-project" },
    metrics: ["Rule merged into SOC Fortress", "95%+ true positives", "50+ simulated attacks"],
    featured: true,
  },
  {
    id: "insider-threat",
    title: "Insider Threat Deception",
    type: "lab",
    tagline: "Honeytokens that tell you who went looking.",
    problem: "Insiders already have access, so the signal has to come from what they touch, not how they got in.",
    role: "Designed the deception layer in Wazuh, the pfSense + Suricata monitoring, and a Python quarantine script.",
    stack: ["Wazuh", "pfSense", "Suricata", "Python", "VirusTotal"],
    platform: "Wazuh + pfSense",
    status: "open-source",
    year: "2025",
    links: { github: repo("insider-threat-detection-deception") },
    metrics: ["100% of access attempts caught", "−30% false positives", "−10% triage time"],
    featured: true,
  },
  {
    id: "malware-analysis",
    title: "Malware Analysis",
    type: "research",
    tagline: "Twenty samples, taken apart in an isolated lab.",
    problem: "IOCs are only useful when they come from the sample's real behaviour, not a vendor summary.",
    role: "Static and dynamic analysis, C2 traffic capture, and a parser to pull embedded payloads.",
    stack: ["DIE", "CFF Explorer", "Wireshark", "FakeNet-NG", "Process Hacker", "FIM"],
    platform: "Isolated lab",
    status: "open-source",
    year: "2025",
    links: { github: repo("Malware-Analysis-and-Prevention-Strategy"), caseStudy: "/blog/depi-r4-project" },
    metrics: ["20+ samples", "C2 behaviour mapped", "Actionable IOCs"],
    featured: true,
  },
  {
    id: "threat-intel-tool",
    title: "Threat Intelligence Tool",
    type: "tool",
    tagline: "One lookup instead of four browser tabs.",
    problem: "Checking a hash or a CVE meant visiting four services and stitching the answers together by hand.",
    role: "Python utility that queries VirusTotal, Hybrid Analysis, NVD and Exploit-DB in one pass.",
    stack: ["Python", "VirusTotal", "Hybrid Analysis", "NVD", "Exploit-DB"],
    platform: "CLI",
    status: "open-source",
    year: "2025",
    links: { github: repo("Threat-Intelligence-Tool"), demo: "https://youtu.be/u_hezaAwnmM" },
    metrics: ["4 intel sources", "10 GitHub stars", "Video demo"],
  },
  {
    id: "attack-simulation",
    title: "Attack Simulation",
    type: "lab",
    tagline: "Find it, prove it, map it, fix it.",
    problem: "A scanner finding is a guess until someone shows it is exploitable and what it leads to.",
    role: "Nessus assessment, Kali proofs of concept on Metasploitable and DVWA, findings mapped to ATT&CK.",
    stack: ["Nessus", "Kali Linux", "Metasploitable", "DVWA", "MITRE ATT&CK"],
    platform: "Kali + Nessus",
    status: "open-source",
    year: "2026",
    links: { github: repo("Attack-Simulation-Security-Assessment") },
    metrics: ["15+ attacks simulated", "Kill Chain mapped", "Fixes recommended"],
  },
  {
    id: "cybersuite",
    title: "3OMDA CyberSuite",
    type: "tool",
    tagline: "Document triage and threat intel in one desktop window.",
    problem: "A suspicious PDF means a parser in one window and four intel sites in four tabs.",
    role: "Merged my PDF malware-analysis toolkit and my threat-intelligence tool into one Tkinter desktop app.",
    stack: ["Python", "Tkinter", "VirusTotal", "Hybrid Analysis", "NVD", "AbuseIPDB", "OTX"],
    platform: "Desktop (Tkinter)",
    status: "open-source",
    year: "2026",
    links: { github: repo("3omda-PDFparser-tool"), docs: "/projects/cybersuite" },
    metrics: ["Static PDF analysis", "5 intel sources", "Built from two earlier tools"],
  },
  {
    id: "webp-converter",
    title: "3omda WebP Converter",
    type: "tool",
    tagline: "Batch images to WebP, from the terminal or a window.",
    problem: "Screenshots for reports and this site were heavy PNGs; converting them one by one does not scale.",
    role: "Wrote a converter and compressor with a CLI (convert.py) and a Tkinter GUI (gui.py).",
    stack: ["Python", "Tkinter", "CLI", "WebP"],
    platform: "CLI + desktop",
    status: "open-source",
    year: "2026",
    links: { github: repo("3omda-WEBP-Converter-and-compressor"), docs: "/projects/webp-converter" },
    metrics: ["CLI + GUI", "Batch conversion", "Compression"],
  },
];

/* ═══ Everything put together — components import this one object ═══ */
export const PORTFOLIO_DATA: PortfolioData = {
  profile: PROFILE,
  experience,
  work,
  languages: SPOKEN_LANGUAGES,
  contributions: CONTRIBUTIONS,
};
