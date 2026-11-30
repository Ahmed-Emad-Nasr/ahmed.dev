"use client";

/*
 * ═══ components/layout/ThemeFxProvider.tsx — the THEME-SWITCH ANIMATION ═══
 *
 * When the theme toggles, the new theme grows out of the click point as a
 * circle (View Transitions API — the browser clips a picture of the new
 * page; css: html.theme-vt in globals.css). Browsers without it get the
 * fallback: a <canvas> over the page draws an expanding disc
 * (the new background colour) with ripple rings and droplets from the click
 * point; halfway through, the real theme flips (next-themes) and the colours
 * ease over (CSS .fx-morph in app/globals.css).
 *
 * Any component can trigger it:
 *   const { transitionTo } = useThemeFx();
 *   transitionTo("light", { x: e.clientX, y: e.clientY });
 *
 * Tweak: the ring / droplet colours → RING and DROP below; the speed per
 * device → getFxDuration() in lib/fx.ts; the canvas background colours →
 * THEME_CANVAS_BG in lib/fx.ts (keep them equal to --background in globals.css).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import {
  getDeviceTier,
  getFxDuration,
  prefersReducedMotion,
  THEME_CANVAS_BG,
} from "@/lib/fx";

/* document.startViewTransition, where the browser has it */
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

interface Origin {
  x: number;
  y: number;
}

interface ThemeFx {
  transitionTo: (theme: "light" | "dark", origin?: Origin) => void;
}

/* React context: lets any component call transitionTo() without passing props */
const ThemeFxContext = createContext<ThemeFx>({ transitionTo: () => { } });

export const useThemeFx = () => useContext(ThemeFxContext);

const RING = "188, 0, 45"; // --primary
const DROP = "255, 215, 0"; // --accent (dark). Works on both canvases.

interface Droplet {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
}

/**
 * Water-drop theme transition. Canvas paints an expanding disc in the
 * incoming theme's background + ripple rings + droplets from the tap
 * origin. The theme class flips mid-flight while a short CSS morph
 * eases every token to its new value (gradual, not a hard cut).
 * Reduced-motion => instant. Low-end device => quick fade.
 */
export function ThemeFxProvider({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const transitionTo = useCallback(
    (theme: "light" | "dark", origin?: Origin) => {
      const canvas = canvasRef.current;
      if (!canvas || runningRef.current) {
        setTheme(theme);
        return;
      }
      if (prefersReducedMotion()) {
        setTheme(theme);
        return;
      }

      const tier = getDeviceTier();
      const duration = tier === "lite" ? 280 : getFxDuration();
      const o: Origin = origin ?? {
        x: window.innerWidth - 40,
        y: 40,
      };
      const maxR =
        Math.hypot(
          Math.max(o.x, window.innerWidth - o.x),
          Math.max(o.y, window.innerHeight - o.y)
        ) + 40;

      /* Where the browser can (View Transitions API): the NEW theme itself
         grows out of the click as a circle. The browser takes a picture of
         the page before and after and only clips the new one — the graphics
         card's job, no drawing per frame. Elsewhere: the canvas disc below. */
      const doc = document as ViewTransitionDocument;
      if (doc.startViewTransition) {
        const root = document.documentElement;
        root.classList.add("theme-vt");
        runningRef.current = true;
        const done = () => {
          root.classList.remove("theme-vt");
          runningRef.current = false;
        };
        try {
          const vt = doc.startViewTransition(() => {
            flushSync(() => setTheme(theme));
            /* next-themes sets the class in an effect; set it now so the
               "after" picture is already in the new theme */
            root.classList.remove("light", "dark");
            root.classList.add(theme);
            root.style.colorScheme = theme;
          });
          vt.ready
            .then(() => {
              root.animate(
                { clipPath: [`circle(0px at ${o.x}px ${o.y}px)`, `circle(${maxR}px at ${o.x}px ${o.y}px)`] },
                { duration: Math.min(duration, 900), easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
              );
            })
            .catch(done);
          vt.finished.then(done, done);
        } catch {
          done();
          setTheme(theme);
        }
        return;
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setTheme(theme);
        return;
      }
      ctx.scale(dpr, dpr);

      runningRef.current = true;
      canvas.style.opacity = "1";
      const bg = THEME_CANVAS_BG[theme];
      const droplets: Droplet[] = Array.from({ length: tier === "lite" ? 0 : 26 }, (_, i) => ({
        angle: (i / 26) * Math.PI * 2 + Math.random() * 0.3,
        dist: 0,
        speed: 0.5 + Math.random() * 1.1,
        size: 1.5 + Math.random() * 3,
        alpha: 0.5 + Math.random() * 0.5,
      }));

      let flipped = false;
      const start = performance.now();

      const frame = (now: number) => {
        // rAF timestamps can predate `start` (vsync vs event clock) 
        // clamp so the radius never goes negative (IndexSizeError).
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = 1 - Math.pow(1 - t, 3);
        const r = eased * maxR;

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        // Incoming-theme disc.
        ctx.beginPath();
        ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();

        if (tier === "full") {
          // Ripple rings trailing the edge.
          for (let k = 1; k <= 3; k++) {
            const rr = r - k * 26 * eased;
            if (rr <= 0) continue;
            ctx.beginPath();
            ctx.arc(o.x, o.y, rr, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${RING},${0.5 - k * 0.12})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
          // Droplets pushed outward.
          for (const d of droplets) {
            d.dist += d.speed * (2 + eased * 6);
            const px = o.x + Math.cos(d.angle) * (r * 0.35 + d.dist);
            const py = o.y + Math.sin(d.angle) * (r * 0.35 + d.dist);
            ctx.beginPath();
            ctx.arc(px, py, d.size * (1 - eased * 0.5), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${t > 0.45 ? RING : DROP},${d.alpha * (1 - t)})`;
            ctx.fill();
          }
        }

        // Flip the theme class mid-flight; CSS morph eases the tokens.
        if (!flipped && t >= 0.42) {
          flipped = true;
          document.documentElement.classList.add("fx-morph");
          setTheme(theme);
        }

        // Fade the disc out at the end to reveal the morphed page.
        if (t > 0.72) {
          canvas.style.opacity = String(1 - (t - 0.72) / 0.28);
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          canvas.style.opacity = "0";
          /* Give the full-screen picture's memory back (it would otherwise
             stay held, invisible, until the page closes) */
          canvas.width = 0;
          canvas.height = 0;
          window.setTimeout(
            () => document.documentElement.classList.remove("fx-morph"),
            450
          );
          runningRef.current = false;
        }
      };

      rafRef.current = requestAnimationFrame(frame);
    },
    [setTheme]
  );

  /* One stable value: every consumer (toggle, palette) re-renders only
     when transitionTo itself changes */
  const value = useMemo(() => ({ transitionTo }), [transitionTo]);

  return (
    <ThemeFxContext.Provider value={value}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[200] opacity-0"
      />
    </ThemeFxContext.Provider>
  );
}
