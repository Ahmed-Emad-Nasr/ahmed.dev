/*
 * data/cv-from-pdf.ts — written by scripts/sync-cv.mjs; don't edit by hand.
 *
 * What the CV PDF (public/Assets/cv/AhmedEmadNasr_CV.pdf) says, read every
 * time the PDF changes. data/cv.ts (the /cv page), data/experience.ts (the
 * home Experience section and the JSON-LD) and data/profile.ts (phone and
 * e-mail) take it over their own hand-written values. A section the script
 * could not read with confidence is left out here, so the hand-written one
 * (or the last good reading) stays. null = not read yet.
 */

export type CvFromPdfEntry = { title: string; org: string; place: string; dates: string; points: string[] };

export interface CvFromPdf {
  /** sha256 of the PDF this was read from */
  hash: string;
  /** The day it was read */
  read: string;
  /** In this CV's layout the first heading line of an entry is the job title (true) or the organisation (false) */
  titleFirst: boolean;
  sections: {
    headline?: string;
    contact?: { phone?: string; email?: string; linkedin?: string; github?: string; wuzzuf?: string };
    education?: { degree: string; school: string; place: string; date: string; gpa: string; coursework: string };
    experience?: CvFromPdfEntry[];
    projects?: { title: string; stack: string; github?: string; demo?: string; points: string[] }[];
    skills?: [string, string][];
    certifications?: [string, string, string][];
    volunteering?: CvFromPdfEntry[];
    awards?: string[];
    languages?: [string, string][];
  };
}

export const CV_FROM_PDF: CvFromPdf | null = {
  "hash": "832fc73982ec2629ca1262e6e8e6847c6c401d3aa2841eaa5bb69736c4e40222",
  "read": "2026-12-15",
  "titleFirst": true,
  "sections": {
    "contact": {
      "phone": "+20 101 397 2690",
      "email": "ahmed.em.nasr@gmail.com",
      "linkedin": "https://linkedin.com/in/ahmed-emad-nasr",
      "github": "https://github.com/ahmed-emad-nasr"
    },
    "education": {
      "degree": "Bachelor of Science (B.Sc.), Computer Science – Information Security and Digital Forensics",
      "school": "Benha University – GPA: 3.78/4.0 | Academic Rank: 8th of 900",
      "place": "Benha, Egypt",
      "date": "Jun 2026",
      "gpa": "3.78/4.0",
      "coursework": ""
    },
    "experience": [
      {
        "title": "SOC Instructors Team Lead (Part-time)",
        "org": "Tips Hindawi",
        "place": "Cairo, Egypt (Hybrid)",
        "dates": "Nov 2026 – Present",
        "points": [
          "Lead the SOC instructor team: interview and select instructors, assign them to student groups, and organise the team",
          "Define the SOC course content each group covers, keeping delivery consistent across all instructors",
          "Teach SOC Internship groups of **50+** students each with hands-on alert triage and investigation"
        ]
      },
      {
        "title": "Cybersecurity Instructor (Part-time)",
        "org": "AMIT Learning",
        "place": "Cairo, Egypt",
        "dates": "Feb 2026 – Present",
        "points": [
          "Authored curriculum and instructed **300+** students in Networking, Linux, **Security+**, and SANS SEC**450** / SEC**504**",
          "Delivered hands-on **SOC**, Pentest, **IAM**, and **GRC** labs, achieving a **10/10** average student feedback score",
          "Delivered Red Hat System Administration I & II courses in collaboration with NTI, achieving a **100%** student pass rate"
        ]
      },
      {
        "title": "Information Security Intern",
        "org": "Banque Misr",
        "place": "Cairo, Egypt",
        "dates": "Jul 2026 – Sep 2026",
        "points": [
          "Assessed GRC gaps across **3** units via ISO **27001**, **PCI DSS**, COBIT & SWIFT KPIs; delivered **6+** remediation actions",
          "Audited enterprise architectures across **IAM**, **PAM**, & DevSecOps, surfacing **5+** control gaps with remediation plans",
          "Audited **SIEM**/DFIR/VAPT workflows, identifying **9** gaps; dark-web intel recommendation adopted for brand protection"
        ]
      },
      {
        "title": "Incident Response Analyst Intern",
        "org": "Digital Egypt Pioneers Initiative (DEPI)",
        "place": "Cairo, Egypt",
        "dates": "Jun 2025 – Jun 2026",
        "points": [
          "Triaged **30+** SOC alerts via NIST **800-61** on THM, LetsDefend & CyberDefenders; maintained **95%+** accuracy rate",
          "Completed all INE **eCIR** labs (threat hunting, SIEM, DFIR) and selected **eCDFP** labs (disk, memory & network forensics)"
        ]
      },
      {
        "title": "Penetration Tester Trainee",
        "org": "Information Technology Institute (ITI)",
        "place": "Benha, Egypt",
        "dates": "May 2025 – Jan 2026",
        "points": [
          "Completed all INE eJPT labs (reconnaissance, enumeration, exploitation, pivoting) & passed the exam with a **90%** score",
          "Completed **100+** labs across PortSwigger, CyberTalents & HTB in Web Exploitation, SQLi, XSS, and Privilege Escalation"
        ]
      }
    ],
    "volunteering": [
      {
        "title": "Cybersecurity Instructor (Volunteer)",
        "org": "Google Developer Groups (GDG)",
        "place": "Benha, Egypt",
        "dates": "Oct 2024 – Oct 2025",
        "points": [
          "Delivered **35+** sessions to **120+** learners, ranked **1st** among **250** instructors, & co-designed **10+** CTF challenges"
        ]
      },
      {
        "title": "Technical Instructor & Committee Member",
        "org": "IEEE",
        "place": "Benha, Egypt",
        "dates": "Jul 2023 – Dec 2023",
        "points": [
          "Led C/Python training for **5+** engineering teams, enabling **20+** students to build Arduino robotic cars"
        ]
      }
    ],
    "projects": [
      {
        "title": "Cyber Defense Academy",
        "stack": "SOC Training Platform",
        "github": "https://github.com/Ahmed-Emad-Nasr/cyber-defense-academy-framework",
        "demo": "https://ahmed-emad-nasr.github.io/cyber-defense-academy-framework/",
        "points": [
          "Built a free, offline-first simulated company SOC (SIEM, EDR, email gateway, SOAR, ticketing) used by **300+** students",
          "Wrote **843** alerts over **54** shifts, **36** tested detection rules, **827** ATT&CK-mapped ADS and a **13,000+** question bank",
          "Produced **234** PCAP & log training files with asset inventory and risk register; verified by **300+** automated tests"
        ]
      },
      {
        "title": "Enterprise SOC Environment & Insider Threat Deception",
        "stack": "",
        "github": "https://github.com/Ahmed-Emad-Nasr/SOC-Environment",
        "demo": "https://youtube.com/playlist?list=PLO1VSSKnwZUgbiE0ev1TUr5wPI9kxxbgL&si=FJNJHU_l57ax-wWo",
        "points": [
          "Simulated **50+** attacks to validate detection rules; achieved **95%+** true positive rate across TTPs",
          "Built Python script to hash files, query threat intel & auto-quarantine malware, cutting triage time by **10%**"
        ]
      },
      {
        "title": "Malware Analysis & Prevention Strategy",
        "stack": "",
        "github": "https://github.com/Ahmed-Emad-Nasr/Malware-Analysis-and-Prevention-Strategy",
        "demo": "https://youtube.com/playlist?list=PLO1VSSKnwZUgGaiDZXU-mKuh8CUZx-gAd&si=SskesPUi-rii_nDH",
        "points": [
          "Deployed isolated lab; analyzed **20+** malware samples via DIE & CFF Explorer to extract actionable IOCs",
          "Conducted dynamic analysis using Wireshark & FakeNet-NG to uncover Command and Control (C**2**) traffic behaviors",
          "Engineered a parsing utility and leveraged FIM to detect & extract embedded malicious payloads (**18+** downloads)"
        ]
      },
      {
        "title": "VerifAI 360 Compliance Framework",
        "stack": "",
        "github": "https://github.com/Ahmed-Emad-Nasr/VerifAI360-Compliance-Framwork",
        "demo": "https://youtu.be/G-Ys6VuV91g?si=1hwSsjMtasM65pm6",
        "points": [
          "Architected an AI-powered GRC platform to automate evidence validation and regulatory control mapping",
          "Engineered risk scoring & automated gap analysis generating remediation plans, cutting manual assessment effort by **30%**",
          "Accelerated assessments by **15%** via automated control mapping across **150+** frameworks"
        ]
      },
      {
        "title": "Vulnerability Assessment & Threat Simulation",
        "stack": "",
        "github": "https://github.com/Ahmed-Emad-Nasr/SOC-Environment",
        "demo": "https://youtube.com/playlist?list=PLcw8B9lEwARs&si=1cd-nghabAvbH8Hn",
        "points": [
          "Conducted Nessus VA and validated vulnerabilities via Kali Linux Pentest POCs on Metasploitable and DVWA",
          "Simulated **15+** attacks mapped to Cyber Kill Chain & MITRE ATT&CK to assess impact and recommend fixes"
        ]
      },
      {
        "title": "Cybersecurity Portfolio & Technical Blog",
        "stack": "",
        "github": "https://github.com/Ahmed-Emad-Nasr/ahmed.dev",
        "demo": "https://ahmed-emad-nasr.github.io/ahmed.dev/",
        "points": [
          "Developed & deployed a technical portfolio & blog, attracting **1,200+** organic visitors",
          "Published **80+** security cases, CTFs, & complex lab solutions, earning **22+** GitHub stars from the security community"
        ]
      }
    ],
    "skills": [
      [
        "SIEM & Detection",
        "Wazuh, Splunk, ELK Stack, Security Onion, Sysmon"
      ],
      [
        "Incident Response & Threat Detection",
        "Security Monitoring, Incident Detection, Alert Triage, IOC Analysis, Log Analysis"
      ],
      [
        "Network Security",
        "TCP/IP, IDS/IPS, Suricata, Wireshark, Zeek, Packet Analysis"
      ],
      [
        "Identity & Access",
        "IAM, PAM, RBAC, Access Control"
      ],
      [
        "Malware & Forensics",
        "YARA, Volatility, Autopsy, PEStudio"
      ],
      [
        "Programming & Automation",
        "Python, Bash, PowerShell, Regex"
      ],
      [
        "Frameworks & Standards",
        "MITRE ATT&CK, NIST CSF, NIST 800-61, NIST 800-53, ISO 27001, Cyber Kill Chain"
      ],
      [
        "Operating Systems",
        "Windows, Windows Server, Linux"
      ],
      [
        "Training & Leadership",
        "Curriculum Design, Technical Instruction, Team Leadership, Mentoring, Interviewing & Hiring"
      ],
      [
        "Soft Skills",
        "Analytical Thinking, Problem Solving, Teamwork, Communication, Adaptability, Public Speaking, Time Management"
      ]
    ],
    "certifications": [
      [
        "eLearnSecurity Junior Penetration Tester v2 (eJPT v2)",
        "INE",
        "2026"
      ],
      [
        "Certified Cybersecurity Educator Professional (CCEP)",
        "Red Team Leaders",
        "2026"
      ],
      [
        "Certified GRC Professional (CGRCP)",
        "Red Team Leaders",
        "2026"
      ],
      [
        "Red Hat System Administration I (RH124)",
        "Red Hat",
        "2026"
      ],
      [
        "HCIA-Datacom V1.0 & HCCDA-Tech Essentials",
        "Huawei",
        "2025"
      ],
      [
        "SOC Level 1 & SOC Level 2 Learning Paths",
        "TryHackMe",
        "2025"
      ],
      [
        "Malware Analysis Fundamentals",
        "Mahara-Tech (ITI)",
        "2025"
      ],
      [
        "Cyber Threat Intelligence 101",
        "arcX",
        "2025"
      ],
      [
        "Cisco Certified Network Associate (CCNA 200-301)",
        "Cisco Systems",
        "2024"
      ]
    ],
    "awards": [
      "Ranked in the Top **1%** of users globally on the TryHackMe platform",
      "Scaled a cybersecurity YouTube channel to **600+** subscribers & **60,000+** views, featuring practical tutorials",
      "Ranked **44th** out of **450** in the ITI & CyberTalents CTF Competition",
      "Officially recognized as a Top Achiever in the Digital Egypt Pioneers Initiative (DEPI) – Round **4**"
    ],
    "languages": [
      [
        "Arabic",
        "Native"
      ],
      [
        "English",
        "Professional Working Proficiency"
      ]
    ]
  }
};
