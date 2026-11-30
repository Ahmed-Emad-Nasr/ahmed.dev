/*
 * ═══ components/labs/LabDiagram.tsx — draws one lab's diagram (data/labs.ts) ═══
 *
 * Pure SVG, rendered on the server: no script per box, nothing to hydrate
 * but the small wrapper that pauses the travelling packets off screen
 * (LabSvg.tsx). What moves, and how little it costs:
 *   · .lab-flow   dashes travel along a link, stepped (a few redraws a second)
 *   · .lab-packet a dot travels along a link (SMIL) — at most two per lab
 *   · .lab-beacon one pulsing dot on the lab's main box
 * All of it pauses off screen, stops on a weak device and with reduced motion
 * (app/globals.css → "Lab diagrams").
 *
 * Colours are the theme's CSS variables, so every diagram follows light/dark
 * and the red/blue of the section it sits in.
 */

import type { ComponentType, SVGProps } from "react";
import {
  Activity,
  Bug,
  Code2,
  Copy,
  Database,
  FileText,
  Fingerprint,
  FolderKanban,
  Globe,
  HardDrive,
  History,
  KeyRound,
  Layers,
  LayoutDashboard,
  Monitor,
  Network,
  Radar,
  ScanSearch,
  Search,
  Server,
  ShieldCheck,
  Siren,
  Skull,
  SquareTerminal,
  Target,
  Ticket,
  User,
  Users,
  Workflow,
} from "lucide-react";
import LabSvg from "@/components/labs/LabSvg";
import type { Lab, LabNode, LabTone } from "@/data/labs";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/* The icon names data/labs.ts may use */
const ICONS: Record<string, Icon> = {
  activity: Activity,
  bug: Bug,
  code: Code2,
  copy: Copy,
  database: Database,
  file: FileText,
  fingerprint: Fingerprint,
  cases: FolderKanban,
  globe: Globe,
  drive: HardDrive,
  history: History,
  key: KeyRound,
  layers: Layers,
  dashboard: LayoutDashboard,
  monitor: Monitor,
  network: Network,
  radar: Radar,
  scan: ScanSearch,
  search: Search,
  server: Server,
  shield: ShieldCheck,
  siren: Siren,
  skull: Skull,
  terminal: SquareTerminal,
  target: Target,
  ticket: Ticket,
  user: User,
  users: Users,
  workflow: Workflow,
};

/* tone name → colour (the theme's CSS variables) */
export const LAB_TONE: Record<LabTone, string> = {
  primary: "var(--primary)",
  accent: "var(--accent)",
  tertiary: "var(--tertiary)",
  muted: "color-mix(in srgb, var(--foreground) 38%, transparent)",
};

const TONES = Object.keys(LAB_TONE) as LabTone[];

/* All the motion runs this many times slower than the `dur` numbers:
   calm enough to read, and fewer frames for the browser to draw */
const SLOW = 2.5;

function Box({ n }: { n: LabNode }) {
  const color = LAB_TONE[n.tone];
  const IconC = n.icon ? ICONS[n.icon] : undefined;
  const lines = n.lines ?? [];
  /* Short boxes: title and sub centred; taller boxes: from the top */
  const top = lines.length === 0 ? n.y + n.h / 2 - 5 : n.y + 30;
  return (
    <g className="lab-node">
      <rect x={n.x} y={n.y} width={n.w} height={n.h} fill="var(--surface)" stroke={color} strokeOpacity="0.5" />
      <rect x={n.x} y={n.y} width="3" height={n.h} fill={color} />
      {/* the corner tick, top-right */}
      <path d={`M${n.x + n.w - 10} ${n.y} H${n.x + n.w} V${n.y + 10}`} fill="none" stroke={color} strokeWidth="2" />
      {IconC && <IconC x={n.x + n.w - 30} y={n.y + 12} width={16} height={16} stroke={color} strokeWidth={1.75} aria-hidden="true" />}
      {n.beacon && <circle cx={n.x + n.w - 42} cy={n.y + 20} r="4" fill="var(--primary)" className="lab-beacon" />}
      <text x={n.x + 16} y={top} className="lab-title" fill="currentColor">
        {n.title}
      </text>
      {n.sub && (
        <text x={n.x + 16} y={top + 19} className="lab-sub" fill="currentColor">
          {n.sub}
        </text>
      )}
      {lines.map((line, i) =>
        line ? (
          <text key={i} x={n.x + 16} y={top + 46 + i * 21} className="lab-line" fill="currentColor">
            <tspan fill={color}>›</tspan> {line}
          </text>
        ) : null,
      )}
      {n.badge && (
        <text x={n.x + 16} y={n.y + n.h - 16} className="lab-sub lab-badge" fill="var(--primary)">
          {n.badge}
        </text>
      )}
    </g>
  );
}

export default function LabDiagram({ lab }: { lab: Lab }) {
  const { diagram: d, id } = lab;
  const [w, h] = d.size;
  const titleId = `lab-${id}-title`;
  const descId = `lab-${id}-desc`;
  return (
    <>
      <LabSvg viewBox={`0 0 ${w} ${h}`} className="min-w-[760px] w-full h-auto" role="img" aria-labelledby={`${titleId} ${descId}`}>
        <title id={titleId}>{d.title}</title>
        <desc id={descId}>{d.desc}</desc>
        <defs>
          {/* a faint dot grid behind the drawing — painted once */}
          <pattern id={`lab-${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="currentColor" fillOpacity="0.07" />
          </pattern>
          {/* an arrowhead per colour, at the end of every link */}
          {TONES.map((t) => (
            <marker key={t} id={`lab-${id}-arrow-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 1 L9 5 L0 9 z" fill={LAB_TONE[t]} />
            </marker>
          ))}
        </defs>
        <rect width={w} height={h} fill={`url(#lab-${id}-grid)`} />

        {/* Zones: a network, a VM, a stage — dashed, behind everything */}
        {d.zones.map((z) => (
          <g key={z.label}>
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              fill={z.tone ? LAB_TONE[z.tone] : "currentColor"}
              fillOpacity="0.035"
              stroke={z.tone ? LAB_TONE[z.tone] : "currentColor"}
              strokeOpacity="0.3"
              strokeDasharray="4 6"
            />
            <text x={z.x + 12} y={z.y + 17} className="lab-zone" fill={z.tone ? LAB_TONE[z.tone] : "currentColor"}>
              {z.label}
            </text>
          </g>
        ))}

        {/* Links, in the direction the data flows */}
        {d.links.map((l, i) => (
          <g key={i}>
            <path d={l.d} fill="none" stroke={LAB_TONE[l.tone]} strokeOpacity="0.3" strokeWidth="2" markerEnd={`url(#lab-${id}-arrow-${l.tone})`} />
            {l.flow && (
              <path
                d={l.d}
                fill="none"
                stroke={LAB_TONE[l.tone]}
                strokeWidth="2"
                strokeDasharray="6 10"
                className="lab-flow"
                style={{ animationDuration: `${((l.dur ?? 1.6) * SLOW).toFixed(2)}s` }}
              />
            )}
            {/* begins at once: a dot waiting for a later start sits at the
                drawing's top-left corner until then */}
            {l.packet && (
              <circle r="4" fill={LAB_TONE[l.tone]} className="lab-packet">
                <animateMotion dur={`${((l.dur ?? 1.6) * 1.6 * SLOW).toFixed(2)}s`} repeatCount="indefinite" path={l.d} begin="0s" />
              </circle>
            )}
            {l.label && (
              <text x={l.lx} y={l.ly} textAnchor="middle" className="lab-label" fill="currentColor">
                {l.label}
              </text>
            )}
          </g>
        ))}

        {d.nodes.map((n) => (
          <Box key={n.id} n={n} />
        ))}
      </LabSvg>
    </>
  );
}
