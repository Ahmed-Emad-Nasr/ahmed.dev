/*
 * ═══ data/labs.ts — every home lab, with its diagram ( the /labs page ) ═══
 *
 * One entry per lab, in the order of the page. Each lab has the text around
 * it (summary, how it works, tools, links) and its DIAGRAM: one SVG drawn by
 * components/labs/LabDiagram.tsx from four lists:
 *
 *   size   → [width, height] of the drawing, in SVG units (the viewBox)
 *   zones  → dashed areas behind the boxes (a network, a VM): x / y = top-left
 *   nodes  → the boxes. x / y = top-left corner, w / h = size,
 *            title = bold line, sub = small line, lines = extra rows (tools),
 *            icon = a name from ICONS in LabDiagram.tsx, beacon = a pulsing
 *            dot (one per lab: the brain of it), badge = a red line at the bottom
 *   links  → the arrows. `d` is an SVG path from the edge of one box to the
 *            edge of another:  "M230 107 H310" = from (230,107) straight to
 *            x=310;  "M230 107 C270 107 270 257 310 257" = a curve.
 *            label / lx / ly = text on the line, flow = dashes travel along it,
 *            packet = a dot travels along it (two per lab at most — each one
 *            keeps the drawing busy), dur = seconds for one trip.
 *
 * ADD A LAB: copy an entry, give it a new id (its address is /labs#lab-<id>),
 * draw its boxes on a sheet of squared paper first, then fill in the numbers.
 * The animations (.lab-flow, .lab-beacon, .lab-packet) are in app/globals.css
 * and stop by themselves when the drawing is off screen.
 */

export type LabTone = "primary" | "accent" | "tertiary" | "muted";

export type LabNode = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  lines?: readonly string[];
  tone: LabTone;
  icon?: string;
  beacon?: boolean;
  badge?: string;
};

export type LabLink = {
  d: string;
  tone: LabTone;
  label?: string;
  lx?: number;
  ly?: number;
  flow?: boolean;
  packet?: boolean;
  dur?: number;
};

export type LabZone = { x: number; y: number; w: number; h: number; label: string; tone?: LabTone };

export type Lab = {
  id: string;
  /** The small red line above the title */
  eyebrow: string;
  titleA: string;
  titleB: string;
  /** The two lines of the title on the Arabic page */
  titleAr?: readonly [string, string];
  /** One plain paragraph anyone can follow */
  summary: string;
  /** The numbers beside the title (left out when there are none to show) */
  stats: readonly { value: string; label: string }[];
  /** "How it works", four short steps in plain words */
  steps: readonly { title: string; text: string }[];
  tools: readonly { group: string; items: readonly string[] }[];
  links: readonly { kind: "github" | "youtube" | "case"; label: string; href: string }[];
  diagram: {
    title: string;
    /** Read by screen readers instead of the drawing */
    desc: string;
    size: readonly [number, number];
    zones: readonly LabZone[];
    nodes: readonly LabNode[];
    links: readonly LabLink[];
    legend: readonly { tone: LabTone; label: string }[];
  };
};

const GH = "https://github.com/Ahmed-Emad-Nasr";

export const LABS: readonly Lab[] = [
  /* ─── 01 · The SOC lab (was the home lab on /blog) ─── */
  {
    id: "soc",
    eyebrow: "Lab 01 // SOC · detection engineering",
    titleA: "Wazuh",
    titleB: "SOC Lab.",
    titleAr: ["مختبر SOC", "على Wazuh."],
    summary:
      "A small company network I built to attack myself. Kali Linux attacks Windows and Linux machines behind a firewall; sensors on every machine and on the network record it; Wazuh raises the alarm, checks the file with VirusTotal, scans and locks it away, and opens a case. Most of the projects on this site were tested here.",
    stats: [
      { value: "50+", label: "Attacks simulated" },
      { value: "95%+", label: "True positives" },
      { value: "52", label: "Custom rules" },
    ],
    steps: [
      { title: "Attack", text: "I launch a known attack against my own Windows and Linux machines (from Kali Linux, with Atomic Red Team)." },
      { title: "Watch", text: "Sensors on the machines and the network record everything that happens (Sysmon, auditd, Suricata, Zeek)." },
      { title: "Detect", text: "Wazuh reads those records and rings an alarm when one of my rules matches; VirusTotal checks suspicious files." },
      { title: "Respond", text: "A script scans the machine and locks the file away (YARA), then a case is opened for the analyst (TheHive)." },
    ],
    tools: [
      { group: "Attack", items: ["Kali Linux", "Atomic Red Team"] },
      { group: "Sensors", items: ["Sysmon", "auditd", "Wazuh FIM", "Suricata", "Zeek"] },
      { group: "Detect & respond", items: ["Wazuh", "VirusTotal API", "YARA", "Python", "TheHive"] },
      { group: "Network", items: ["pfSense", "VMware"] },
    ],
    links: [
      { kind: "github", label: "Source & reports", href: `${GH}/SOC-Environment` },
      { kind: "youtube", label: "Setup playlist", href: "https://youtube.com/playlist?list=PLO1VSSKnwZUgbiE0ev1TUr5wPI9kxxbgL" },
      { kind: "youtube", label: "Attack playlist", href: "https://youtube.com/playlist?list=PLO1VSSKnwZUgdrITjagQD0mikt6Xk64yX" },
      { kind: "case", label: "Case study", href: "/blog/soc-env-depi-r3-project" },
    ],
    diagram: {
      title: "Wazuh SOC lab architecture",
      desc: "Kali Linux attacks Windows and Linux endpoints behind pfSense. Endpoint logs (Sysmon, auditd, file integrity) and Suricata and Zeek network alerts flow into Wazuh. Wazuh enriches hashes through VirusTotal, triggers a YARA scan and quarantine script, and opens cases in TheHive.",
      size: [1060, 470],
      zones: [
        { x: 5, y: 190, w: 240, h: 270, label: "Network edge" },
        { x: 295, y: 40, w: 240, h: 270, label: "Endpoints" },
        { x: 585, y: 40, w: 465, h: 420, label: "SIEM & response", tone: "primary" },
      ],
      nodes: [
        { id: "kali", x: 20, y: 70, w: 210, h: 74, title: "Kali Linux", sub: "Atomic Red Team · manual", tone: "primary", icon: "skull" },
        { id: "pfsense", x: 20, y: 220, w: 210, h: 74, title: "pfSense", sub: "Firewall · segmentation", tone: "muted", icon: "shield" },
        { id: "ids", x: 20, y: 370, w: 210, h: 74, title: "Suricata + Zeek", sub: "Network IDS · traffic logs", tone: "tertiary", icon: "radar" },
        { id: "win", x: 310, y: 70, w: 210, h: 74, title: "Windows hosts", sub: "Sysmon · Wazuh agent · FIM", tone: "muted", icon: "monitor" },
        { id: "linux", x: 310, y: 220, w: 210, h: 74, title: "Linux hosts", sub: "auditd · Wazuh agent · FIM", tone: "muted", icon: "terminal" },
        { id: "wazuh", x: 600, y: 180, w: 210, h: 154, title: "Wazuh SIEM", sub: "Manager · indexer · dashboard", lines: ["correlation · MITRE tags"], tone: "primary", icon: "activity", beacon: true, badge: "52 custom rules" },
        { id: "vt", x: 850, y: 70, w: 190, h: 74, title: "VirusTotal", sub: "Hash enrichment (API)", tone: "accent", icon: "globe" },
        { id: "yara", x: 850, y: 220, w: 190, h: 74, title: "YARA + script", sub: "Scan · auto-quarantine", tone: "accent", icon: "scan" },
        { id: "hive", x: 850, y: 370, w: 190, h: 74, title: "TheHive", sub: "Case management", tone: "tertiary", icon: "cases" },
      ],
      links: [
        { d: "M230 107 H310", tone: "primary", label: "attack", lx: 270, ly: 98, flow: true, packet: true, dur: 1.8 },
        { d: "M230 107 C270 107 270 257 310 257", tone: "primary" },
        { d: "M125 294 V370", tone: "muted", label: "mirror", lx: 160, ly: 336, flow: true, dur: 1.6 },
        { d: "M520 107 C560 107 560 220 600 220", tone: "muted", label: "logs", lx: 585, ly: 148 },
        { d: "M520 257 H600", tone: "muted", flow: true, dur: 1.6 },
        { d: "M230 407 C420 407 460 300 600 300", tone: "tertiary", label: "alerts", lx: 420, ly: 382, flow: true, dur: 2.6 },
        { d: "M810 220 C830 220 830 107 850 107", tone: "accent" },
        { d: "M810 257 H850", tone: "accent", flow: true, packet: true, dur: 1.5 },
        { d: "M810 300 C830 300 830 407 850 407", tone: "tertiary" },
      ],
      legend: [
        { tone: "primary", label: "the attack" },
        { tone: "muted", label: "what the sensors record" },
        { tone: "tertiary", label: "alerts & cases" },
        { tone: "accent", label: "checks & automatic response" },
      ],
    },
  },

  /* ─── 02 · Insider threat deception ─── */
  {
    id: "insider",
    eyebrow: "Lab 02 // Deception · insider threat",
    titleA: "Insider Threat",
    titleB: "Deception.",
    titleAr: ["كشف التهديد الداخلي", "بالخداع."],
    summary:
      "An insider already has a password, so the warning has to come from what they touch. I planted decoy files and fake credentials that no honest employee has a reason to open. The moment someone opens, copies or sends one out, Wazuh knows who did it, and a script checks the file and locks it away.",
    stats: [
      { value: "100%", label: "Access attempts caught" },
      { value: "−30%", label: "False positives" },
      { value: "−10%", label: "Triage time" },
    ],
    steps: [
      { title: "Plant", text: "Decoy files and fake credentials (honeytokens) sit among the real files, where only someone snooping would look." },
      { title: "Watch", text: "Wazuh file-integrity monitoring records who opened or changed them; pfSense and Suricata watch what leaves the network." },
      { title: "Detect", text: "My deception rules in Wazuh turn any touch on a decoy into a high-severity alert, with the user and the machine." },
      { title: "Respond", text: "A Python script checks the file with VirusTotal and quarantines it, so the analyst starts with the evidence." },
    ],
    tools: [
      { group: "Deception", items: ["Honeytokens", "Decoy files & shares"] },
      { group: "Monitoring", items: ["Wazuh FIM (who-data)", "pfSense", "Suricata"] },
      { group: "Detect & respond", items: ["Wazuh rules", "Python", "VirusTotal API"] },
    ],
    links: [{ kind: "github", label: "Source", href: `${GH}/insider-threat-detection-deception` }],
    diagram: {
      title: "Insider threat deception lab",
      desc: "A trusted user touches decoy files and fake credentials planted among real files. Wazuh file-integrity monitoring on the workstations and pfSense with Suricata on the network edge send the events to Wazuh, whose deception rules raise an alert naming the user, and a Python script checks the file with VirusTotal and quarantines it.",
      size: [1060, 430],
      zones: [{ x: 285, y: 20, w: 260, h: 400, label: "Monitored company network" }],
      nodes: [
        { id: "insider", x: 20, y: 160, w: 200, h: 90, title: "Insider", sub: "Real account · bad intent", lines: ["opens · copies · sends"], tone: "primary", icon: "user" },
        { id: "decoys", x: 300, y: 50, w: 230, h: 96, title: "Decoy files", sub: "Honeytokens · fake creds", lines: ["nobody honest opens them"], tone: "accent", icon: "key" },
        { id: "ws", x: 300, y: 180, w: 230, h: 74, title: "Workstations", sub: "Wazuh agent · FIM who-data", tone: "muted", icon: "monitor" },
        { id: "edge", x: 300, y: 300, w: 230, h: 96, title: "pfSense + Suricata", sub: "Egress · exfil signatures", lines: ["what leaves the network"], tone: "tertiary", icon: "shield" },
        { id: "wazuh", x: 620, y: 130, w: 200, h: 160, title: "Wazuh SIEM", sub: "Deception rules", lines: ["who · what · when", "high severity"], tone: "primary", icon: "activity", beacon: true },
        { id: "script", x: 880, y: 60, w: 165, h: 90, title: "Python", sub: "VirusTotal check", lines: ["auto-quarantine"], tone: "accent", icon: "code" },
        { id: "alert", x: 880, y: 250, w: 165, h: 90, title: "Alert", sub: "User · machine · file", lines: ["to the analyst"], tone: "tertiary", icon: "siren" },
      ],
      links: [
        { d: "M220 185 C260 185 260 98 300 98", tone: "primary", label: "touches", lx: 258, ly: 128, flow: true, packet: true, dur: 2 },
        { d: "M220 217 H300", tone: "primary" },
        { d: "M220 235 C260 235 260 348 300 348", tone: "primary", label: "exfil", lx: 258, ly: 300, flow: true, dur: 2 },
        { d: "M530 98 C575 98 575 170 620 170", tone: "muted", label: "fim", lx: 575, ly: 125 },
        { d: "M530 217 H620", tone: "muted", flow: true, dur: 1.6 },
        { d: "M530 348 C575 348 575 250 620 250", tone: "tertiary", label: "alerts", lx: 575, ly: 318 },
        { d: "M820 170 C850 170 850 105 880 105", tone: "accent", flow: true, packet: true, dur: 1.5 },
        { d: "M820 250 C850 250 850 295 880 295", tone: "tertiary", flow: true, dur: 1.6 },
      ],
      legend: [
        { tone: "primary", label: "what the insider does" },
        { tone: "muted", label: "what the sensors record" },
        { tone: "tertiary", label: "network alerts & the analyst" },
        { tone: "accent", label: "decoys & automatic response" },
      ],
    },
  },

  /* ─── 03 · Active Directory ─── */
  {
    id: "active-directory",
    eyebrow: "Lab 03 // Identity · Active Directory",
    titleA: "Active Directory",
    titleB: "Attack Lab.",
    titleAr: ["مختبر هجمات", "Active Directory."],
    summary:
      "Most company networks run on Active Directory, so most real attacks go through it. I built a Windows domain on VMware — a domain controller on Windows Server 2019 and domain-joined Windows clients — attacked it the way real intruders do, and wrote the Wazuh rules that catch each attack from the Windows event logs and Sysmon.",
    stats: [
      { value: "04", label: "AD attacks" },
      { value: "04", label: "Detections" },
    ],
    steps: [
      { title: "Build", text: "A domain controller (Windows Server 2019: AD DS, DNS, Group Policy) and Windows clients joined to the domain, with users and groups." },
      { title: "Attack", text: "From Kali: map the domain with BloodHound, then Kerberoasting, password spraying, Pass-the-Hash and DCSync." },
      { title: "Watch", text: "The domain controller's Security log and Sysmon on every machine go to Wazuh through its agents." },
      { title: "Detect", text: "One Wazuh rule per attack, built on the Windows event IDs it leaves behind and tagged with its ATT&CK technique." },
    ],
    tools: [
      { group: "Domain", items: ["Windows Server 2019", "AD DS", "DNS", "Group Policy", "Windows 10"] },
      { group: "Attack", items: ["Kali Linux", "BloodHound", "Impacket", "NetExec", "Mimikatz"] },
      { group: "Detect", items: ["Wazuh", "Sysmon", "Windows Security log", "MITRE ATT&CK"] },
      { group: "Platform", items: ["VMware"] },
    ],
    links: [{ kind: "youtube", label: "Building the server", href: "https://www.youtube.com/watch?v=XJ9KbMSEqGY" }],
    diagram: {
      title: "Active Directory attack and detection lab",
      desc: "A Kali Linux machine attacks a Windows domain on VMware: a Windows Server 2019 domain controller running AD DS, DNS and Group Policy, and domain-joined Windows 10 clients. Windows Security events and Sysmon go to Wazuh, which detects Kerberoasting (event 4769), password spraying (4625 and 4771), Pass-the-Hash (4624 NTLM logons) and DCSync (4662).",
      size: [1100, 420],
      zones: [
        { x: 315, y: 40, w: 260, h: 345, label: "Windows domain · VMware" },
        { x: 625, y: 20, w: 470, h: 390, label: "Detection", tone: "primary" },
      ],
      nodes: [
        { id: "kali", x: 20, y: 140, w: 210, h: 120, title: "Kali Linux", sub: "The attacker", lines: ["BloodHound · Impacket", "NetExec · Mimikatz"], tone: "primary", icon: "skull" },
        { id: "dc", x: 330, y: 70, w: 230, h: 120, title: "Domain Controller", sub: "Windows Server 2019", lines: ["AD DS · DNS · Group Policy", "Sysmon · Wazuh agent"], tone: "muted", icon: "server" },
        { id: "clients", x: 330, y: 250, w: 230, h: 120, title: "Windows clients", sub: "Windows 10 · domain-joined", lines: ["domain users & groups", "Sysmon · Wazuh agent"], tone: "muted", icon: "users" },
        { id: "wazuh", x: 640, y: 130, w: 210, h: 150, title: "Wazuh SIEM", sub: "Windows events + Sysmon", lines: ["one rule per attack", "ATT&CK tagged"], tone: "primary", icon: "activity", beacon: true },
        { id: "kerb", x: 900, y: 50, w: 185, h: 64, title: "Kerberoasting", sub: "4769 · RC4 tickets", tone: "accent", icon: "ticket" },
        { id: "spray", x: 900, y: 140, w: 185, h: 64, title: "Password spray", sub: "4625 / 4771 bursts", tone: "accent", icon: "key" },
        { id: "pth", x: 900, y: 230, w: 185, h: 64, title: "Pass-the-Hash", sub: "4624 · NTLM logon", tone: "accent", icon: "fingerprint" },
        { id: "dcsync", x: 900, y: 320, w: 185, h: 64, title: "DCSync", sub: "4662 · replication", tone: "accent", icon: "copy" },
      ],
      links: [
        { d: "M230 170 C280 170 280 130 330 130", tone: "primary", label: "kerberos", lx: 280, ly: 138, flow: true, packet: true, dur: 2 },
        { d: "M230 230 C280 230 280 310 330 310", tone: "primary", label: "ntlm", lx: 280, ly: 290, flow: true, dur: 2 },
        { d: "M445 190 V250", tone: "muted", label: "gpo", lx: 470, ly: 224 },
        { d: "M560 130 C600 130 600 180 640 180", tone: "muted", label: "events", lx: 600, ly: 146, flow: true, dur: 1.6 },
        { d: "M560 310 C600 310 600 240 640 240", tone: "muted", label: "sysmon", lx: 600, ly: 296 },
        { d: "M850 175 C875 175 875 82 900 82", tone: "accent", flow: true, packet: true, dur: 1.6 },
        { d: "M850 195 C875 195 875 172 900 172", tone: "accent" },
        { d: "M850 215 C875 215 875 262 900 262", tone: "accent" },
        { d: "M850 235 C875 235 875 352 900 352", tone: "accent", flow: true, dur: 1.6 },
      ],
      legend: [
        { tone: "primary", label: "the attack" },
        { tone: "muted", label: "domain traffic & logs" },
        { tone: "accent", label: "what each detection looks for" },
      ],
    },
  },

  /* ─── 04 · Security Onion ─── */
  {
    id: "security-onion",
    eyebrow: "Lab 04 // Network security monitoring",
    titleA: "Security Onion",
    titleB: "NSM Lab.",
    titleAr: ["مختبر NSM", "على Security Onion."],
    summary:
      "Logs tell you what a machine says happened; the network shows what really crossed the wire. pfSense copies every packet to a Security Onion sensor, which raises signature alerts, writes a log of every connection, keeps the full traffic and pulls files out of it. I hunt there on live attacks from Kali and on recorded traffic from real malware.",
    stats: [
      { value: "04", label: "Sensor engines" },
      { value: "Full", label: "Packet capture" },
    ],
    steps: [
      { title: "Mirror", text: "pfSense copies all traffic from the lab network to the Security Onion sensor, so nothing on the wire is missed." },
      { title: "Inspect", text: "Suricata raises signature alerts, Zeek logs every connection, DNS query and HTTP request, Stenographer keeps the full packets, Strelka scans the files." },
      { title: "Hunt", text: "In the Security Onion console: alerts, Hunt and dashboards, then a pivot from any alert to the exact packets behind it." },
      { title: "Replay", text: "Recorded traffic from real malware infections is imported with so-import-pcap, so I practise on real attacks safely." },
    ],
    tools: [
      { group: "Sensor", items: ["Suricata", "Zeek", "Stenographer", "Strelka"] },
      { group: "Analysis", items: ["Security Onion console", "Elasticsearch", "Kibana", "CyberChef"] },
      { group: "Traffic", items: ["pfSense (mirror)", "Kali Linux", "so-import-pcap"] },
    ],
    links: [],
    diagram: {
      title: "Security Onion network security monitoring lab",
      desc: "Kali Linux attacks Windows and Linux hosts behind pfSense, which mirrors all traffic to a standalone Security Onion sensor. Suricata, Zeek, Stenographer full packet capture and Strelka file scanning feed Elasticsearch and the Security Onion console, where alerts are hunted and pivoted to packets. Recorded malware traffic is replayed into the sensor with so-import-pcap.",
      size: [1080, 450],
      zones: [{ x: 570, y: 20, w: 505, h: 420, label: "Security Onion · standalone", tone: "tertiary" }],
      nodes: [
        { id: "kali", x: 20, y: 60, w: 210, h: 74, title: "Kali Linux", sub: "Scans · exploits · C2 tests", tone: "primary", icon: "skull" },
        { id: "replay", x: 20, y: 320, w: 210, h: 90, title: "PCAP replay", sub: "so-import-pcap", lines: ["real malware traffic"], tone: "primary", icon: "history" },
        { id: "pfsense", x: 290, y: 60, w: 220, h: 74, title: "pfSense", sub: "Gateway · mirror port", tone: "muted", icon: "shield" },
        { id: "hosts", x: 290, y: 180, w: 200, h: 74, title: "Lab hosts", sub: "Windows · Linux", tone: "muted", icon: "monitor" },
        { id: "suricata", x: 590, y: 60, w: 200, h: 70, title: "Suricata", sub: "Signature alerts", tone: "tertiary", icon: "radar" },
        { id: "zeek", x: 590, y: 150, w: 200, h: 70, title: "Zeek", sub: "Conn · DNS · HTTP logs", tone: "tertiary", icon: "network" },
        { id: "steno", x: 590, y: 240, w: 200, h: 70, title: "Stenographer", sub: "Full packet capture", tone: "tertiary", icon: "drive" },
        { id: "strelka", x: 590, y: 330, w: 200, h: 70, title: "Strelka", sub: "File extraction · scans", tone: "tertiary", icon: "file" },
        { id: "es", x: 840, y: 90, w: 220, h: 90, title: "Elasticsearch", sub: "Every event, searchable", lines: ["Kibana dashboards"], tone: "muted", icon: "database" },
        { id: "soc", x: 840, y: 230, w: 220, h: 130, title: "SOC console", sub: "Alerts · Hunt · Cases", lines: ["pivot to the packets", "CyberChef"], tone: "primary", icon: "dashboard", beacon: true },
      ],
      links: [
        { d: "M230 97 H290", tone: "primary", label: "attack", lx: 260, ly: 88, flow: true, packet: true, dur: 1.6 },
        { d: "M390 134 V180", tone: "muted" },
        { d: "M510 97 C550 97 550 95 590 95", tone: "tertiary", label: "mirror", lx: 550, ly: 84, flow: true, dur: 1.6 },
        { d: "M510 97 C550 97 550 185 590 185", tone: "tertiary" },
        { d: "M510 97 C550 97 550 275 590 275", tone: "tertiary" },
        { d: "M230 365 C430 365 470 210 590 200", tone: "primary", label: "replay", lx: 400, ly: 340, flow: true, dur: 2.6 },
        { d: "M590 205 C565 205 565 365 590 365", tone: "muted", label: "files", lx: 548, ly: 300 },
        { d: "M790 95 C815 95 815 125 840 125", tone: "muted", flow: true, packet: true, dur: 1.5 },
        { d: "M790 185 C815 185 815 150 840 150", tone: "muted" },
        { d: "M790 365 C820 365 820 170 840 170", tone: "muted" },
        { d: "M950 180 V230", tone: "accent", label: "query", lx: 978, ly: 210, flow: true, dur: 1.4 },
        { d: "M790 275 C815 275 815 290 840 290", tone: "accent", label: "pcap", lx: 815, ly: 268 },
      ],
      legend: [
        { tone: "primary", label: "attack & replayed traffic" },
        { tone: "tertiary", label: "the mirrored copy" },
        { tone: "muted", label: "logs & extracted files" },
        { tone: "accent", label: "hunting & pivots" },
      ],
    },
  },

  /* ─── 05 · Malware analysis (the tools are the ones in his kit folder) ─── */
  {
    id: "malware",
    eyebrow: "Lab 05 // Malware analysis",
    titleA: "Malware Analysis",
    titleB: "Isolated Lab.",
    titleAr: ["مختبر معزول", "لتحليل البرمجيات الخبيثة."],
    summary:
      "A Windows virtual machine cut off from the internet and from my real network, reset to a clean snapshot after every sample. Each sample is read first without running it (static analysis), then run and watched — processes, registry, files and the network it tries to call (dynamic analysis). What comes out is a list of indicators other defenders can block.",
    stats: [
      { value: "10+", label: "Samples analysed" },
      { value: "27", label: "Tools" },
    ],
    steps: [
      { title: "Isolate", text: "A host-only Windows VM with no internet, saved as a clean snapshot; FakeNet-NG and FakeDNS answer the sample's calls instead." },
      { title: "Read it", text: "Static analysis without running it: packer, PE headers, imports, resources and hidden strings (DIE, PEStudio, PE-bear, FLOSS)." },
      { title: "Run it", text: "Dynamic analysis: every process, registry key, file and connection it touches is recorded (Procmon, Regshot, Sysmon, Wireshark)." },
      { title: "Report", text: "ProcDOT turns the recording into a graph; the hashes, domains, IPs and behaviour become IOCs. Then the VM goes back to clean." },
    ],
    tools: [
      { group: "Identify & unpack", items: ["DIE", "Exeinfo PE", "PEStudio", "PE-bear", "CFF Explorer (Explorer Suite)", "Resource Hacker", "HxD"] },
      { group: "Strings", items: ["Strings", "FLOSS", "StringSifter"] },
      { group: "Behaviour", items: ["Process Monitor", "Process Explorer", "Process Hacker", "System Informer", "Sysmon"] },
      { group: "Changes", items: ["Regshot", "RegistryChangesView", "FolderChangesView", "FileActivityWatch"] },
      { group: "Network", items: ["FakeNet-NG", "FakeDNS", "Wireshark"] },
      { group: "Graph & forensics", items: ["ProcDOT", "Graphviz", "FTK Imager", "Autopsy", "Python"] },
    ],
    links: [
      { kind: "github", label: "Source & reports", href: `${GH}/Malware-Analysis-and-Prevention-Strategy` },
      { kind: "youtube", label: "Playlist", href: "https://youtube.com/playlist?list=PLO1VSSKnwZUgGaiDZXU-mKuh8CUZx-gAd" },
      { kind: "case", label: "Case study", href: "/blog/depi-r4-project" },
    ],
    diagram: {
      title: "Isolated malware analysis lab",
      desc: "A malware sample enters an isolated Windows analysis VM with no internet, restored from a clean snapshot after every run. Static analysis with DIE, Exeinfo PE, PEStudio, PE-bear, CFF Explorer, Resource Hacker, HxD, Strings, FLOSS and StringSifter comes first; then dynamic analysis with Process Monitor, Process Explorer, Process Hacker, System Informer, Sysmon, Regshot, RegistryChangesView, FolderChangesView, FileActivityWatch, FakeNet-NG, FakeDNS and Wireshark. ProcDOT with Graphviz draws the behaviour, FTK Imager and Autopsy handle the disk, Python scripts parse documents, and the result is a report of indicators of compromise.",
      size: [1120, 420],
      zones: [{ x: 205, y: 20, w: 910, h: 390, label: "Analysis VM · host-only · no internet", tone: "accent" }],
      nodes: [
        { id: "snap", x: 20, y: 60, w: 170, h: 90, title: "Clean snapshot", sub: "VMware", lines: ["revert after every run"], tone: "muted", icon: "history" },
        { id: "sample", x: 20, y: 215, w: 170, h: 90, title: "Sample", sub: "10+ real malware", lines: ["static + dynamic"], tone: "primary", icon: "bug" },
        {
          id: "static", x: 220, y: 50, w: 220, h: 340, title: "Static", sub: "Read it, don't run it", tone: "tertiary", icon: "search",
          lines: ["DIE · Exeinfo PE", "PEStudio · PE-bear", "CFF Explorer", "Resource Hacker", "HxD — raw bytes", "Strings · FLOSS", "StringSifter", "", "packer · imports", "resources · strings"],
        },
        {
          id: "dynamic", x: 480, y: 50, w: 220, h: 340, title: "Dynamic", sub: "Run it, watch it", tone: "primary", icon: "activity", beacon: true,
          lines: ["Process Monitor · Sysmon", "Process Explorer", "Process Hacker", "System Informer", "Regshot", "RegistryChangesView", "FolderChangesView", "FileActivityWatch", "FakeNet-NG · FakeDNS", "Wireshark"],
        },
        { id: "procdot", x: 740, y: 50, w: 190, h: 100, title: "ProcDOT", sub: "Procmon + PCAP → graph", lines: ["Graphviz"], tone: "muted", icon: "workflow" },
        { id: "forensics", x: 740, y: 170, w: 190, h: 100, title: "Forensics", sub: "Disk & memory images", lines: ["FTK Imager · Autopsy"], tone: "muted", icon: "drive" },
        { id: "python", x: 740, y: 290, w: 190, h: 100, title: "Python", sub: "My own parsers", lines: ["embedded payloads"], tone: "muted", icon: "code" },
        { id: "report", x: 965, y: 120, w: 140, h: 200, title: "Report", sub: "IOCs", lines: ["hashes", "domains · IPs", "registry keys", "behaviour", "how to block it"], tone: "accent", icon: "file" },
      ],
      links: [
        { d: "M105 150 V215", tone: "muted", label: "revert", lx: 140, ly: 186 },
        { d: "M190 260 H220", tone: "primary", flow: true, dur: 1.4 },
        { d: "M440 220 H480", tone: "tertiary", label: "run", lx: 460, ly: 208, flow: true, packet: true, dur: 1.6 },
        { d: "M700 100 H740", tone: "muted", flow: true, dur: 1.4 },
        { d: "M700 220 H740", tone: "muted" },
        { d: "M700 340 H740", tone: "muted", flow: true, dur: 1.4 },
        { d: "M930 100 C948 100 948 170 965 170", tone: "accent" },
        { d: "M930 220 H965", tone: "accent", flow: true, packet: true, dur: 1.4 },
        { d: "M930 340 C948 340 948 270 965 270", tone: "accent" },
      ],
      legend: [
        { tone: "tertiary", label: "static analysis" },
        { tone: "primary", label: "the sample & running it" },
        { tone: "muted", label: "recordings & images" },
        { tone: "accent", label: "the findings" },
      ],
    },
  },

  /* ─── 06 · Vulnerability assessment & attack simulation ─── */
  {
    id: "attack-simulation",
    eyebrow: "Lab 06 // Vulnerability assessment",
    titleA: "Attack",
    titleB: "Simulation.",
    titleAr: ["محاكاة", "الهجمات."],
    summary:
      "A scanner finding is only a guess until someone proves it. Nessus scans two deliberately vulnerable targets; I then prove each finding with a real exploit from Kali, map every attack to the Cyber Kill Chain and MITRE ATT&CK, and turn the results into a ranked list of fixes.",
    stats: [
      { value: "15+", label: "Attacks simulated" },
      { value: "02", label: "Targets" },
    ],
    steps: [
      { title: "Scan", text: "Nessus and Nmap find the open services and known weaknesses on Metasploitable and DVWA." },
      { title: "Prove", text: "Each finding is exploited from Kali (Metasploit, Burp Suite) to show it is real and what it leads to." },
      { title: "Map", text: "Every attack is placed on the Cyber Kill Chain and tagged with its MITRE ATT&CK technique." },
      { title: "Fix", text: "The findings are ranked by risk and each one gets a recommended fix." },
    ],
    tools: [
      { group: "Scan", items: ["Nessus", "Nmap"] },
      { group: "Exploit", items: ["Kali Linux", "Metasploit", "Burp Suite"] },
      { group: "Targets", items: ["Metasploitable 2", "DVWA"] },
      { group: "Map & report", items: ["Cyber Kill Chain", "MITRE ATT&CK"] },
    ],
    links: [{ kind: "github", label: "Source & report", href: `${GH}/Attack-Simulation-Security-Assessment` }],
    diagram: {
      title: "Vulnerability assessment and attack simulation lab",
      desc: "Kali Linux with Nessus, Nmap, Metasploit and Burp Suite scans and attacks two vulnerable targets on an isolated network: Metasploitable 2 and DVWA. The findings are proved with exploits, mapped to the Cyber Kill Chain and MITRE ATT&CK, and turned into a report of recommended fixes.",
      size: [900, 400],
      zones: [{ x: 335, y: 30, w: 250, h: 330, label: "Vulnerable targets · isolated" }],
      nodes: [
        { id: "kali", x: 20, y: 90, w: 240, h: 200, title: "Kali Linux", sub: "The attacker", lines: ["Nessus — scan", "Nmap — discovery", "Metasploit — exploit", "Burp Suite — web"], tone: "primary", icon: "skull", beacon: true },
        { id: "meta", x: 350, y: 70, w: 220, h: 90, title: "Metasploitable 2", sub: "Linux · vulnerable services", lines: ["ftp · smb · ssh · db"], tone: "muted", icon: "server" },
        { id: "dvwa", x: 350, y: 240, w: 220, h: 90, title: "DVWA", sub: "Vulnerable web app", lines: ["SQLi · XSS · upload"], tone: "muted", icon: "globe" },
        { id: "findings", x: 670, y: 40, w: 210, h: 74, title: "Findings", sub: "Nessus · CVSS · proof", tone: "tertiary", icon: "target" },
        { id: "map", x: 670, y: 160, w: 210, h: 74, title: "Kill Chain + ATT&CK", sub: "15+ attacks mapped", tone: "accent", icon: "layers" },
        { id: "fix", x: 670, y: 280, w: 210, h: 74, title: "Fix plan", sub: "Risk-ranked fixes", tone: "accent", icon: "file" },
      ],
      links: [
        { d: "M260 140 C305 140 305 115 350 115", tone: "primary", label: "exploit", lx: 305, ly: 108, flow: true, packet: true, dur: 1.8 },
        { d: "M260 240 C305 240 305 285 350 285", tone: "primary", label: "web", lx: 305, ly: 280, flow: true, dur: 1.8 },
        { d: "M570 115 C620 115 620 77 670 77", tone: "tertiary", label: "results", lx: 620, ly: 86 },
        { d: "M570 285 C625 285 615 100 670 100", tone: "tertiary", flow: true, dur: 2 },
        { d: "M775 114 V160", tone: "accent", flow: true, packet: true, dur: 1.2 },
        { d: "M775 234 V280", tone: "accent" },
      ],
      legend: [
        { tone: "primary", label: "scans & exploits" },
        { tone: "tertiary", label: "what was found" },
        { tone: "accent", label: "mapping & the fix plan" },
      ],
    },
  },
];

/** Every distinct tool across all the labs — the number on the page */
export const LAB_TOOL_COUNT = new Set(LABS.flatMap((l) => l.tools.flatMap((g) => g.items))).size;
