"use client";

/*
 * The hidden terminal (type "3omda" anywhere, or from the palette): another
 * way to browse — ls lists the cases, open opens one, cat cv gets the CV.
 * Loaded on first use.
 *
 * ═══ components/layout/Terminal.tsx — the hidden TERMINAL ═══
 *
 * HOW TO ADD A COMMAND:
 *   1. add a `case "mycommand": { … break; }` inside the switch in run()
 *      (search for `case "whoami"` and copy its shape),
 *   2. inside it, print output with
 *        print("one line")                      → normal grey text
 *        print("oops", "err")                   → red error line
 *        printAll(["line 1", "line 2"])         → several lines
 *      `arg` = everything typed after the command ("open xyz" → "xyz"),
 *   3. add a line for it in the `help` case so people can find it.
 * The welcome text is BANNER; the hidden CTF flag is FLAG.
 * Data shown: the cases, certificates, projects and training profiles from
 * /palette-index.json (fetched when the terminal opens — lib/palette-index.ts
 * — instead of carrying the data files, ~130 KB, in this code); the profile
 * lines from data/profile.ts.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { lockScroll } from "@/lib/scroll";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/use-lang";
import { loadPaletteIndex } from "@/lib/palette-index";
import type { PaletteIndex } from "@/lib/library-data";
import { CV_PDF_HREF, normalizePublicHref } from "@/lib/shared";
import { PROFILE } from "@/data/profile";

type Line = { id: number; text: string; kind: "in" | "out" | "err" | "dim" };

const BANNER = [
  "3OMDA SHELL v1.2 — information security portfolio",
  'Type "help" for commands, "exit" to close. There is a flag hidden in here.',
];

/* The hidden challenge: `ls -a` shows a dotfile, `cat` gives Base64, and
   `decode` (or any Base64 tool) gives the flag. Small, but it rewards exactly
   the habit the job needs — look at what is hidden, then decode it. */
const FLAG = "3omda{d3f3nd3rs_r34d_th3_l0gs}";
const FLAG_B64 = typeof btoa === "function" ? btoa(FLAG) : "";

/** Maximum number of lines kept — without it the DOM grows unbounded */
const MAX_LINES = 300;

/* One class per output line kind */
const LINE_CLASS: Record<string, string> = {
  in: "text-foreground whitespace-pre-wrap [word-break:break-word]",
  out: "text-foreground/65 whitespace-pre-wrap [word-break:break-word]",
  err: "text-primary-ink whitespace-pre-wrap",
  dim: "text-foreground/60 whitespace-pre-wrap",
};

export default function Terminal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { path } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap([dialogRef], true);
  /* Line ids continue after the banner's */
  const lineId = useRef(BANNER.length);

  const [lines, setLines] = useState<Line[]>(() =>
    BANNER.map((text, index) => ({ id: index, text, kind: "dim" as const })),
  );
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  /* Cases and certificates: fetched when the terminal opens */
  const [index, setIndex] = useState<PaletteIndex | null>(null);
  useEffect(() => {
    let alive = true;
    void loadPaletteIndex().then((data) => alive && setIndex(data));
    return () => {
      alive = false;
    };
  }, []);
  const cases = useMemo(() => index?.cases ?? [], [index]);
  const certs = useMemo(() => index?.certs ?? [], [index]);

  /* Add one output line (kinds: "out" normal, "err" red, "dim" faint, "in" = the typed command) */
  const print = useCallback((text: string, kind: Line["kind"] = "out") => {
    setLines((prev) => {
      const next = [...prev, { id: lineId.current++, text, kind }];
      return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next;
    });
  }, []);

  const printAll = useCallback(
    (texts: string[], kind: Line["kind"] = "out") => {
      setLines((prev) => {
        const next = [
          ...prev,
          ...texts.map((text) => ({ id: lineId.current++, text, kind })),
        ];
        return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next;
      });
    },
    [],
  );

  /* Runs one typed command line */
  const run = useCallback(
    (raw: string) => {
      const input = raw.trim();
      if (!input) return;

      print(`3omda@portfolio:~$ ${input}`, "in");
      setHistory((h) => [input, ...h].slice(0, 50));
      setHistoryIndex(-1);

      const [command, ...args] = input.split(/\s+/);
      const arg = args.join(" ");

      /* The list commands need the index; it is usually here before the
         first command is typed */
      if (!index && ["ls", "open", "certs", "skills", "work", "ranks"].includes(command.toLowerCase())) {
        print("loading the lists… try again in a second", "dim");
        return;
      }

      /* ═══ The commands — one `case` each ═══ */
      switch (command.toLowerCase()) {
        case "help":
          printAll([
            "help              — this list",
            "whoami            — short bio",
            "ls                — list all cases",
            "ls <keyword>      — filter the list",
            "open <n|id>       — open a case page",
            `certs [keyword]   — list ${certs.length ? `all ${certs.length}` : "the"} certifications, courses & records`,
            "work              — list open-source projects",
            "cat cv            — open the CV",
            "skills            — most used tools",
            "ranks             — public training profiles",
            "contact           — how to reach me",
            "neofetch          — system info, the portfolio way",
            "history           — commands you ran",
            "clear             — clear the screen",
            "exit              — close the terminal",
          ]);
          break;

        case "whoami":
          printAll([
            `${PROFILE.name} — ${PROFILE.title}.`,
            `Focus: ${PROFILE.focus.join(", ")}.`,
            `${cases.length} documented cases in the library.`,
          ]);
          break;

        case "ls": {
          if (arg === "-a" || arg === "-la" || arg === "-al") {
            printAll(["./", "../", ".flag", "cases/", "cv.pdf", "contact.txt"], "out");
            break;
          }
          const filtered = arg
            ? cases.filter((c) =>
                `${c.title} ${c.category} ${c.tools.join(" ")} ${c.tags.join(" ")}`
                  .toLowerCase()
                  .includes(arg.toLowerCase()),
              )
            : cases;

          if (!filtered.length) {
            print(`ls: no case matches "${arg}"`, "err");
            break;
          }

          printAll(
            filtered.map((c) => {
              const index = String(cases.indexOf(c) + 1).padStart(2, "0");
              return `${index}  ${c.title}  [${c.category}]`;
            }),
          );
          break;
        }

        case "open": {
          if (!arg) {
            print("open: needs a number or an id. Try: open 1", "err");
            break;
          }

          /* A list number (all digits) or the case id */
          const target = /^\d+$/.test(arg)
            ? cases[Number(arg) - 1]
            : cases.find((c) => c.id === arg.toLowerCase());

          if (!target) {
            print(`open: no case "${arg}"`, "err");
            break;
          }

          print(`opening ${target.title}…`, "dim");
          onClose();
          router.push(path(`/blog/${target.id}`));
          break;
        }

        case "cat":
          if (arg === ".flag") {
            printAll([FLAG_B64, "", "hint: that is not plain text. try: decode <string>"], "out");
            break;
          }
          if (arg.toLowerCase() === "cv") {
            print("opening CV…", "dim");
            window.open(normalizePublicHref(CV_PDF_HREF), "_blank", "noopener");
          } else {
            print(`cat: ${arg || "missing operand"}: No such file`, "err");
          }
          break;

        case "certs": {
          const list = arg
            ? certs.filter((c) =>
                `${c.title} ${c.issuer} ${c.kind} ${c.summary}`.toLowerCase().includes(arg.toLowerCase()),
              )
            : certs;
          if (!list.length) {
            print(`certs: no certificate matches "${arg}"`, "err");
            break;
          }
          printAll(
            list.map((c, idx) => `${String(idx + 1).padStart(2, "0")}  ${c.title}  [${c.issuer}] (${c.group})`),
          );
          break;
        }

        case "work":
          printAll(
            (index?.work ?? []).map(
              (w, idx) => `${String(idx + 1).padStart(2, "0")}  ${w.title.padEnd(26, " ")} [${w.type}] — ${w.tagline}`,
            ),
          );
          break;

        case "skills": {
          const counts = new Map<string, number>();
          for (const item of cases) {
            for (const tool of item.tools) counts.set(tool, (counts.get(tool) ?? 0) + 1);
          }
          printAll(
            [...counts.entries()]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 12)
              .map(([tool, count]) => `${String(count).padStart(2, " ")}x  ${tool}`),
          );
          break;
        }

        case "ranks": {
          const all = index?.platforms ?? [];
          printAll(all.map((p) => `${p.name.toLowerCase().replace(/\s+/g, "").padEnd(15, " ")}${p.url.replace(/^https:\/\//, "")}`));
          if (index?.thm.rooms) print(`tryhackme: top ${index.thm.topPercentage}% worldwide · ${index.thm.rooms} rooms`, "dim");
          break;
        }

        case "contact":
          printAll([
            `email     ${PROFILE.contact.email}`,
            `linkedin  ${PROFILE.contact.linkedin.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}`,
            `wuzzuf    ${PROFILE.contact.wuzzuf.replace(/^https:\/\//, "")}`,
            `github    github.com/${PROFILE.contact.github}`,
            `medium    ${PROFILE.contact.medium.replace(/^https:\/\//, "")}`,
            `x         ${PROFILE.contact.x.replace(/^https:\/\//, "")}`,
            `tiktok    ${PROFILE.contact.tiktok.replace(/^https:\/\/(www\.)?/, "")}`,
          ]);
          break;

        case "decode": {
          if (!arg) {
            print("decode: needs a Base64 string", "err");
            break;
          }
          try {
            const text = atob(arg.trim());
            print(text, "out");
            if (text === FLAG) {
              printAll([
                "",
                "▲ flag captured. Nicely done.",
                `If you read logs like that, we should talk: ${PROFILE.contact.email}`,
              ], "dim");
            }
          } catch {
            print("decode: not valid Base64", "err");
          }
          break;
        }

        case "neofetch":
          printAll([
            "   ▄▀▀▄      3omda@portfolio",
            "  █ AE █     ───────────────",
            "   ▀▄▄▀      role     " + PROFILE.title,
            "             focus    " + PROFILE.focus.join(" · "),
            "             cases    " + cases.length,
            "             base     " + PROFILE.contact.location,
            "             shell    3omda-sh 1.2",
            "             theme    Neo-Samurai (dark)",
          ]);
          break;

        case "history":
          if (!history.length) print("history: empty", "dim");
          else printAll([...history].reverse().map((h, i) => `${String(i + 1).padStart(3, " ")}  ${h}`));
          break;

        case "sudo":
          print("Nice try. This incident has been reported.", "err");
          break;

        case "clear":
          setLines([]);
          break;

        case "exit":
          onClose();
          break;

        default:
          print(`${command}: command not found. Try "help".`, "err");
      }
    },
    [index, cases, certs, history, onClose, print, printAll, router, path],
  );

  // ── focus + scroll lock ─────────────────────────────────────────────────
  useEffect(() => {
    inputRef.current?.focus();
    lockScroll(true);
    return () => lockScroll(false);
  }, []);

  // Keep the view pinned to the last line
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      run(value);
      setValue("");
      return;
    }

    // ArrowUp/Down move through previous commands, like any shell
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setValue(history[next]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      /* -1 = no history entry */
      const next = Math.max(historyIndex - 1, -1);
      setHistoryIndex(next);
      setValue(next < 0 ? "" : history[next] ?? "");
    }
  };

  return (
    <div
      className="ui-fade-in fixed inset-0 z-[300] flex items-start justify-center bg-background/85 px-4 pt-[12vh]"
      /* A shell: English, left to right, on the Arabic pages too */
      lang="en"
      dir="ltr"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Terminal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ui-pop-in relative flex h-[min(520px,76vh)] w-full max-w-2xl flex-col overflow-hidden border border-foreground/10 bg-surface"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="absolute top-0 start-0 h-[2px] w-full bg-gradient-to-r from-primary via-primary/40 to-transparent" aria-hidden="true" />
        <div className="flex items-center gap-3 border-b border-foreground/10 px-4 py-3">
          <span className="h-2 w-2 bg-primary" aria-hidden="true" />
          <span className="flex-1 font-mono text-[0.625rem] uppercase tracking-[0.3em] text-foreground/60">3omda@portfolio: ~</span>
          <button
            type="button"
            className="border border-foreground/15 p-1.5 text-foreground/40 transition-colors hover:border-primary hover:text-primary-ink"
            onClick={onClose}
            aria-label="Close terminal"
          >
            <X size={14} />
          </button>
        </div>

        <div ref={bodyRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 font-mono text-[0.8125rem] leading-[1.65] max-sm:text-xs">
          {lines.map((line) => (
            <p key={line.id} className={LINE_CLASS[line.kind]}>
              {line.text}
            </p>
          ))}

          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="shrink-0 text-accent max-sm:text-[0.6875rem]" aria-hidden="true">
              3omda@portfolio:~$
            </span>
            <input
              ref={inputRef}
              className="min-w-0 flex-1 border-0 bg-transparent text-[1rem] text-foreground outline-none [font-family:inherit]"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Terminal input"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
