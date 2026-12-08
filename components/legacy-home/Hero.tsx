'use client';

/*
 * Homepage hero — product walkthrough console (light theme, dark-mode aware).
 *
 * Left: positioning copy + email capture. Right: a self-playing walkthrough of
 * the two ways a user builds a list in Harvin, mirroring the real app screens:
 *
 *   A · Upload a list
 *     1 Upload          – drag a sheet in from the computer
 *     2 Detect columns  – columns mapped; each marked complete / half filled / empty
 *     3 Fill & rank     – gaps filled, every account ranked against the Company Profile
 *     4 Pick accounts   – Lists tab: filter Strong / Mid / Low fit, select, Find leads
 *     5 Find leads      – set role priority and leads per account (up to 10)
 *     6 List            – accounts and their leads together in one list
 *
 *   B · Build from scratch
 *     1 Target companies – list name, industries OR lookalike, size, geography, revenue
 *     2 Review           – optional premium criterion (MAU / store count / funding
 *                          stage / category), optional Company Fit scoring
 *     3 Pick companies   – choose which found companies to find leads for
 *     4 People           – role priority + leads per account
 *     5 List
 *
 * Each scene is drawn on a fixed 600×372 stage that scales to the column, so
 * the scripted cursor's coordinates always land on the right control. All
 * motion is CSS keyed off a remount: .hw-paused freezes it (used off-screen),
 * hover only holds the current step.
 *
 * Colours come from CSS variables on .hw-root (--ink / --panel / --stage),
 * redefined under .dark, so one class string serves both themes.
 *
 * Companies are real (public logos); fit scores and counts are illustrative,
 * and lead names are blurred — the console labels the data as illustrative.
 *
 * The previous hero (man-at-laptop scene) is preserved in HeroClassic.tsx.
 */

import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  GripVertical,
  Loader2,
  Mail,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  Globe,
  Search,
  Sparkles,
  Store,
  Upload,
} from 'lucide-react';
import { useModal } from '@/components/ModalContext';
import TrustedStrip from '@/components/legacy-home/TrustedStrip';
import { DISPLAY, SUBHEAD } from '@/components/legacy-home/ui';
import HarvinMark from '@/components/HarvinMark';

const styles = `
  @property --hw-n { syntax: '<integer>'; inherits: false; initial-value: 0; }

  .hw-root { --ink: 28 27 25; --panel: #FFFFFF; --stage: #FBFAF7; --menu: #FFFFFF; }
  .dark .hw-root { --ink: 255 255 255; --panel: #141311; --stage: #0F0E0D; --menu: #1F1D1B; }

  @keyframes hwFadeUp  { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
  @keyframes hwIn      { from { opacity: 0; transform: translateY(8px); }  to { opacity: 1; transform: none; } }
  @keyframes hwSceneIn { from { opacity: 0; transform: translateY(10px) scale(.985); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } }
  @keyframes hwPop     { 0% { opacity: 0; transform: scale(.6); } 70% { opacity: 1; transform: scale(1.08); } 100% { opacity: 1; transform: scale(1); } }
  @keyframes hwMenu    { from { opacity: 0; transform: translateY(-6px) scale(.97); } to { opacity: 1; transform: none; } }
  @keyframes hwShow    { to { opacity: 1; } }
  @keyframes hwOut     { to { opacity: 0; } }
  @keyframes hwBar     { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes hwRingRun { from { stroke-dashoffset: 50.27; } to { stroke-dashoffset: 0; } }
  @keyframes hwCount   { from { --hw-n: 0; } to { --hw-n: var(--hw-to); } }
  @keyframes hwMoveY   { to { transform: translateY(var(--dy)); } }
  @keyframes hwLift    { 0%, 100% { transform: none; box-shadow: none; } 15%, 85% { transform: scale(1.025); box-shadow: 0 10px 24px rgba(0,0,0,.18); } }
  @keyframes hwRise    { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @keyframes hwRipple  { 0% { opacity: .7; transform: scale(.3); } 100% { opacity: 0; transform: scale(1.7); } }
  @keyframes hwFlash   { 0% { background: rgb(var(--ember-400)/.25); } 100% { background: transparent; } }
  @keyframes hwBeam    { from { transform: translateX(-30%); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } to { transform: translateX(560px); opacity: 0; } }
  @keyframes hwShimmer { from { background-position: -200% 0; } to { background-position: 200% 0; } }
  @keyframes hwKnob    { to { transform: translateX(16px); } }
  @keyframes hwGlow    { 0%, 100% { box-shadow: 0 0 0 0 rgb(var(--ember-400)/0); } 50% { box-shadow: 0 0 0 5px rgb(var(--ember-400)/.18); } }
  @keyframes hwCaretOn { 0% { box-shadow: 1.5px 0 0 rgb(var(--ember-400)); } 100% { box-shadow: none; } }
  @keyframes hwCaret   { 0%, 49% { box-shadow: 1.5px 0 0 rgb(var(--ember-400)); } 50%, 100% { box-shadow: none; } }
  @keyframes hwFloat   { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }

  .hw-count { counter-reset: hwn var(--hw-n); animation: hwCount var(--hw-dur, 1.3s) cubic-bezier(.2,.8,.2,1) both; }
  .hw-count::after { content: counter(hwn); }
  .hw-skel { background: linear-gradient(90deg, rgb(var(--ink) / .05) 25%, rgb(var(--ink) / .11) 50%, rgb(var(--ink) / .05) 75%); background-size: 200% 100%; animation: hwShimmer 1.1s linear infinite; }

  .hw-paused, .hw-paused * { animation-play-state: paused !important; }

  @media (prefers-reduced-motion: reduce) {
    .hw-stage *, .hw-stage *::after { animation-duration: 1ms !important; animation-delay: 0ms !important; animation-iteration-count: 1 !important; }
  }
`;

/* Theme-variable class strings (full literals so Tailwind's JIT sees them). */
const T1 = 'text-[rgb(var(--ink))]';
const T2 = 'text-[rgb(var(--ink)/0.65)]';
const T3 = 'text-[rgb(var(--ink)/0.48)]';
const T4 = 'text-[rgb(var(--ink)/0.32)]';
const LINE = 'border-[rgb(var(--ink)/0.09)]';
const LINE2 = 'border-[rgb(var(--ink)/0.15)]';
const FILL = 'bg-[rgb(var(--ink)/0.035)]';
const PANEL = 'bg-[var(--panel)]';
const SH_CARD = 'shadow-[0_8px_30px_rgba(28,27,25,0.10)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.45)]';

const OK = 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
const WARN = 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
const BAD = 'border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-300';
const EMBER_T = 'text-ember-600 dark:text-ember-300';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';
/** One-shot animation that holds its first frame until `delay` and its last after. */
const a = (name: string, delay: number, dur = 0.45, ease = EASE): React.CSSProperties => ({
  animation: `${name} ${dur}s ${ease} ${delay}s both`,
});
/** Brief white flash over a button when the cursor presses it. */
const pressFx = (t: number): React.CSSProperties => ({ animation: `hwShow .1s ${t}s both, hwOut .3s ${t + 0.15}s forwards` });

const STAGE_W = 600;
const STAGE_H = 372;

/* ── Real company logos ────────────────────────────────────────────────── */

const LOGO_FILE: Record<string, string> = {
  Etsy: 'etsy.svg', eBay: 'ebay.svg', DoorDash: 'doordash.svg', Instacart: 'instacart.svg', Mailchimp: 'mailchimp.svg',
  Starbucks: 'starbucks.svg', Nike: 'nike.svg', "Macy's": 'macys.svg', 'Under Armour': 'underarmour.svg', 'New Balance': 'newbalance.svg',
  Snowflake: 'snowflake.svg', Databricks: 'databricks.svg', ClickHouse: 'clickhouse.svg', MongoDB: 'mongodb.svg', Elastic: 'elastic.svg', Datadog: 'datadog.svg',
};

function Logo({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <span
      className={`grid flex-shrink-0 place-items-center overflow-hidden rounded-[6px] border ${LINE} bg-white p-[3px]`}
      style={{ width: size, height: size }}
    >
      <img src={`/logos/${LOGO_FILE[name]}`} alt="" className="h-full w-full object-contain" />
    </span>
  );
}

/** Harvin's own mark, used wherever the product is "speaking". */
const Mark = ({ size = 14 }: { size?: number }) => (
  <HarvinMark className="flex-shrink-0" style={{ width: size, height: size }} />
);

/* ── Stage primitives ──────────────────────────────────────────────────── */

type Pt = [t: number, x: number, y: number, click?: boolean];

/** Moves its children along timed waypoints (stage px). */
function Mover({ pts, children, className = '', offset = [0, 0] }: { pts: Pt[]; children: React.ReactNode; className?: string; offset?: [number, number] }) {
  const id = `hwm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const T = pts[pts.length - 1][0];
  const frames = pts
    .map(([t, x, y]) => `${((t / T) * 100).toFixed(3)}% { transform: translate(${x + offset[0]}px, ${y + offset[1]}px); animation-timing-function: cubic-bezier(.45,0,.25,1); }`)
    .join(' ');
  return (
    <>
      <style>{`@keyframes ${id} { ${frames} }`}</style>
      <span aria-hidden="true" className={`pointer-events-none absolute left-0 top-0 ${className}`} style={{ animation: `${id} ${T}s linear both` }}>
        {children}
      </span>
    </>
  );
}

/** Scripted cursor with a click ripple at every `click` waypoint. */
function Cursor({ pts }: { pts: Pt[] }) {
  return (
    <>
      {pts.filter((p) => p[3]).map(([t, x, y], i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute z-30 h-7 w-7 rounded-full border-2 border-ember-400/80 opacity-0"
          style={{ left: x - 14, top: y - 14, animation: `hwRipple .55s ease-out ${t}s forwards` }}
        />
      ))}
      <Mover pts={pts} offset={[-3, -2]} className="z-40">
        <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-[0_2px_5px_rgba(0,0,0,0.35)]">
          <path d="M2 2 L2 17 L6.2 13.2 L9 19.5 L11.8 18.3 L9.1 12.1 L14.8 12.1 Z" fill="#fff" stroke="#1C1B19" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </Mover>
    </>
  );
}

/** Placeholder that gives way to the real value at `at` seconds. */
function Swap({ from, to, at, className = '' }: { from: React.ReactNode; to: React.ReactNode; at: number; className?: string }) {
  return (
    <span className={`inline-grid min-w-0 ${className}`}>
      <span className="min-w-0 truncate [grid-area:1/1]" style={a('hwOut', at, 0.2)}>{from}</span>
      <span className="min-w-0 truncate opacity-0 [grid-area:1/1]" style={a('hwIn', at, 0.35)}>{to}</span>
    </span>
  );
}

/** CSS-only count-up (registered @property), so it pauses with the console. */
function Count({ to, at, dur = 1.3 }: { to: number; at: number; dur?: number }) {
  return <span className="hw-count tabular-nums" style={{ '--hw-to': to, '--hw-dur': `${dur}s`, animationDelay: `${at}s` } as React.CSSProperties} />;
}

/** Character-by-character typing with a travelling caret. */
function Typed({ text, start, cps = 18 }: { text: string; start: number; cps?: number }) {
  const chars = Array.from(text);
  return (
    <>
      {chars.map((ch, i) => {
        const d = start + i / cps;
        const last = i === chars.length - 1;
        return (
          <span
            key={i}
            className="opacity-0"
            style={{
              animation: last
                ? `hwShow 1ms linear ${d}s both, hwCaret 1s steps(1) ${d}s infinite`
                : `hwShow 1ms linear ${d}s both, hwCaretOn ${1 / cps}s steps(1) ${d}s`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </>
  );
}

/** Checkbox that ticks at `at` (never if omitted). */
function Box({ at }: { at?: number }) {
  return (
    <span className={`relative grid h-4 w-4 flex-shrink-0 place-items-center rounded-[4px] border ${LINE2} ${PANEL}`}>
      {at !== undefined && (
        <span className="absolute inset-[-1px] grid place-items-center rounded-[4px] bg-ember-600 text-pure opacity-0" style={a('hwPop', at, 0.3)}>
          <Check size={11} strokeWidth={3.2} aria-hidden="true" />
        </span>
      )}
    </span>
  );
}

type TierName = 'Strong' | 'Mid' | 'Low';
const TIER: Record<TierName, string> = { Strong: OK, Mid: WARN, Low: `${LINE} ${FILL} ${T3}` };
const tierOf = (fit: number): TierName => (fit >= 80 ? 'Strong' : fit >= 50 ? 'Mid' : 'Low');

function Fit({ fit }: { fit: number }) {
  const t = tierOf(fit);
  return (
    <span className="flex items-center gap-1.5">
      <span className={`w-5 text-right text-[12px] font-semibold tabular-nums ${T1}`}>{fit}</span>
      <span className={`rounded-full border px-1.5 py-[1px] text-[10px] font-semibold ${TIER[t]}`}>{t}</span>
    </span>
  );
}

const Lbl = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <p className={`text-[10px] font-semibold uppercase tracking-[0.13em] ${T3} ${className}`}>{children}</p>
);

const Badge = ({ at, children, tone = OK }: { at: number; children: React.ReactNode; tone?: string }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[3px] text-[10.5px] font-semibold opacity-0 ${tone}`} style={a('hwPop', at, 0.35)}>
    {children}
  </span>
);

/** Mini app tab bar used on the list screens. */
function AppTabs({ active }: { active: 'Discover' | 'Lists' | 'Leads' }) {
  return (
    <div className={`absolute left-4 right-4 top-3 flex items-center gap-5 border-b ${LINE} text-[12px]`}>
      {(['Discover', 'Lists', 'Leads'] as const).map((t) => (
        <span key={t} className={`-mb-px border-b-2 pb-2 font-medium ${t === active ? `border-ember-500 ${T1}` : `border-transparent ${T3}`}`}>
          {t}
        </span>
      ))}
    </div>
  );
}

/** Ember action button with press flash; positioned by className. */
function Action({ children, at, className, style }: { children: React.ReactNode; at?: number; className: string; style?: React.CSSProperties }) {
  return (
    <span
      className={`absolute flex items-center justify-center gap-1.5 rounded-btn bg-ember-600 font-semibold text-pure shadow-[0_4px_14px_rgba(13,13,12,0.3)] ${className}`}
      style={style}
    >
      {children}
      {at !== undefined && <span className="absolute inset-0 rounded-btn bg-white/30 opacity-0" style={pressFx(at)} />}
    </span>
  );
}

/* ── Demo data (real companies; scores illustrative) ───────────────────── */

const CO: Record<string, { desc: string; size: string; fit: number }> = {
  Etsy: { desc: 'Online marketplace', size: '1K–5K', fit: 92 },
  eBay: { desc: 'Online marketplace', size: '10K+', fit: 90 },
  DoorDash: { desc: 'Delivery marketplace', size: '10K+', fit: 88 },
  Instacart: { desc: 'Grocery delivery', size: '1K–5K', fit: 84 },
  Mailchimp: { desc: 'Email marketing', size: '1K–5K', fit: 61 },
  Starbucks: { desc: 'Coffee retail', size: '10K+', fit: 34 },
  Nike: { desc: 'Footwear & apparel', size: '10K+', fit: 93 },
  "Macy's": { desc: 'Department stores', size: '10K+', fit: 88 },
  'Under Armour': { desc: 'Sportswear', size: '10K+', fit: 84 },
  'New Balance': { desc: 'Footwear', size: '5K–10K', fit: 81 },
};
// Starbucks scores Low in the upload flow but leads the from-scratch flow —
// different target profiles, so it gets its own score there.
const FIT_B: Record<string, number> = { Starbucks: 90 };

/* ══ FLOW A · UPLOAD A LIST ═══════════════════════════════════════════════ */

/* A1 — drag the sheet in from the computer */
function SceneUpload() {
  const FILES = [
    { name: 'Q3 board deck.pdf', Icon: FileText, hot: false },
    { name: 'accounts_q4.xlsx', Icon: FileSpreadsheet, hot: true },
    { name: 'invoice_1182.pdf', Icon: FileText, hot: false },
  ];
  return (
    <>
      <p className={`absolute left-4 top-[44px] text-[10px] font-semibold uppercase tracking-[0.13em] ${T4}`}>Your computer</p>
      <div className={`absolute left-4 top-[64px] w-[210px] overflow-hidden rounded-[10px] border ${LINE} ${PANEL} ${SH_CARD}`}>
        <div className={`flex h-8 items-center gap-1.5 border-b ${LINE} px-3`}>
          <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
          <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
          <span className="h-2 w-2 rounded-full bg-[#28C840]" />
          <span className={`ml-2 text-[11px] font-medium ${T2}`}>Downloads</span>
        </div>
        {FILES.map(({ name, Icon, hot }) => (
          <div key={name} className={`relative flex h-[34px] items-center gap-2 px-3 text-[11.5px] ${T2}`}>
            {hot && <span className="absolute inset-x-1 inset-y-[3px] rounded-md bg-[#2F6AE8] opacity-0" style={a('hwShow', 1.1, 0.15)} />}
            <Icon size={14} className={`relative ${hot ? 'text-emerald-600 dark:text-emerald-300' : T4}`} aria-hidden="true" />
            <span className="relative truncate">
              {hot ? <Swap at={1.1} from={name} to={<span className="text-white">{name}</span>} /> : name}
            </span>
          </div>
        ))}
      </div>

      {/* Harvin's upload zone */}
      <div className={`absolute bottom-4 left-[244px] right-4 top-4 rounded-[14px] border border-dashed ${LINE2} ${FILL}`}>
        <span className="absolute inset-0 rounded-[14px] border-2 border-ember-400 bg-ember-500/[0.06] opacity-0" style={{ animation: `hwShow .2s 1.7s both, hwOut .3s 2.5s forwards` }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center" style={a('hwOut', 2.45, 0.2)}>
          <span className={`grid h-11 w-11 place-items-center rounded-full border ${LINE} ${PANEL} ${T2} ${SH_CARD}`} style={{ animation: 'hwFloat 2.4s ease-in-out infinite' }}>
            <Upload size={18} aria-hidden="true" />
          </span>
          <p className={`text-[13px] font-semibold ${T1}`}>Upload a list</p>
          <p className={`text-[11.5px] ${T3}`}>Drag a CSV or Excel file here</p>
        </div>

        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 opacity-0" style={a('hwIn', 2.5, 0.4)}>
          <div className={`rounded-[12px] border ${LINE} ${PANEL} p-3.5 ${SH_CARD}`}>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <FileSpreadsheet size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-[13px] font-semibold ${T1}`}>accounts_q4.xlsx</p>
                <p className={`text-[11px] ${T3}`}>500 rows · 6 columns</p>
              </div>
              <span className="grid justify-items-end">
                <span className={`text-[11px] ${T3} [grid-area:1/1]`} style={a('hwOut', 3.75, 0.2)}>Uploading…</span>
                <span className="[grid-area:1/1]"><Badge at={3.8}><Check size={11} strokeWidth={3} aria-hidden="true" /> Uploaded</Badge></span>
              </span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-[rgb(var(--ink)/0.08)]">
              <div className="h-full origin-left rounded-full bg-ember-500" style={a('hwBar', 2.6, 1.1, 'cubic-bezier(.4,0,.2,1)')} />
            </div>
          </div>
          <p className={`mt-3 flex items-center justify-center gap-1.5 text-[11.5px] ${T2} opacity-0`} style={a('hwIn', 4.1, 0.35)}>
            <Loader2 size={12} className="animate-spin text-ember-500" aria-hidden="true" /> Detecting columns…
          </p>
        </div>
      </div>

      {/* the file being dragged */}
      <span className="absolute left-0 top-0 z-30 opacity-0" style={{ animation: `hwShow .1s 1.15s both, hwOut .15s 2.45s forwards` }}>
        <Mover pts={[[0, 70, 147], [1.3, 70, 147], [2.4, 404, 186], [6, 404, 186]]} offset={[8, 6]}>
          <span className={`flex rotate-[-3deg] items-center gap-1.5 rounded-md border ${LINE2} ${PANEL} px-2 py-1 text-[11px] font-medium ${T1} shadow-[0_10px_24px_rgba(0,0,0,0.22)]`}>
            <FileSpreadsheet size={12} className="text-emerald-600 dark:text-emerald-300" aria-hidden="true" /> accounts_q4.xlsx
          </span>
        </Mover>
      </span>

      <Cursor pts={[[0, 330, 330], [0.3, 330, 330], [1.1, 70, 147, true], [1.3, 70, 147], [2.4, 404, 186], [2.6, 404, 186], [3.5, 470, 330], [6, 470, 330]]} />
    </>
  );
}

/* A2 — columns detected, gaps called out */
const COLUMNS: { file: string; field: string; pct: number }[] = [
  { file: 'Company Name', field: 'Company', pct: 100 },
  { file: 'Website', field: 'Website', pct: 72 },
  { file: 'Industry', field: 'Industry', pct: 0 },
  { file: 'Employees', field: 'Company size', pct: 41 },
  { file: 'Country', field: 'Country', pct: 58 },
  { file: 'Revenue', field: 'Annual revenue', pct: 0 },
];
const colStatus = (pct: number) =>
  pct === 100 ? { label: 'Complete', cls: OK, bar: 'bg-emerald-500' } : pct === 0 ? { label: 'Empty', cls: BAD, bar: 'bg-red-500' } : { label: 'Half filled', cls: WARN, bar: 'bg-amber-500' };

function SceneDetect() {
  return (
    <div className="absolute inset-4 flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <FileSpreadsheet size={16} aria-hidden="true" />
          </span>
          <div>
            <p className={`text-[13px] font-semibold ${T1}`}>accounts_q4.xlsx</p>
            <p className={`text-[11px] ${T3}`}>500 rows</p>
          </div>
        </div>
        <span className={`flex items-center gap-1.5 text-[11.5px] ${T2} opacity-0`} style={a('hwIn', 0.2)}>
          <Mark size={13} /> <span className={`font-semibold ${T1}`}>6</span> columns detected automatically
        </span>
      </div>

      <div className={`relative mt-3 overflow-hidden rounded-[12px] border ${LINE} ${PANEL}`}>
        {/* scan beam travelling down as columns are read */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-transparent via-ember-400/15 to-transparent opacity-0"
          style={{ animation: `hwShow .1s .3s both, hwMoveY 1.9s linear .3s both, hwOut .2s 2.2s forwards`, '--dy': '230px' } as React.CSSProperties}
        />
        <div className={`grid grid-cols-[118px_16px_112px_1fr_88px] items-center gap-2 border-b ${LINE} ${FILL} px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${T3}`}>
          <span>In your file</span><span /><span>Harvin field</span><span>Filled</span><span className="text-right">Status</span>
        </div>
        {COLUMNS.map((c, i) => {
          const s = colStatus(c.pct);
          const at = 0.35 + i * 0.28;
          return (
            <div key={c.file} className={`grid grid-cols-[118px_16px_112px_1fr_88px] items-center gap-2 border-b ${LINE} px-3 py-[6px] text-[12px] opacity-0 last:border-b-0`} style={a('hwIn', at)}>
              <span className={`truncate font-mono text-[11px] ${T3}`}>{c.file}</span>
              <ArrowRight size={12} className={T4} aria-hidden="true" />
              <span className={`truncate font-medium ${T1}`}>{c.field}</span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[rgb(var(--ink)/0.08)]">
                  <span className={`block h-full origin-left rounded-full ${s.bar}`} style={{ width: `${c.pct}%`, ...a('hwBar', at + 0.15, 0.7) }} />
                </span>
                <span className={`w-8 text-right text-[11px] tabular-nums ${T3}`}>{c.pct}%</span>
              </span>
              <span className="flex justify-end">
                <span className={`rounded-full border px-2 py-[2px] text-[10.5px] font-semibold opacity-0 ${s.cls}`} style={a('hwPop', at + 0.5, 0.35)}>{s.label}</span>
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-auto flex items-center gap-3 rounded-[12px] border border-ember-500/30 bg-ember-500/[0.07] px-3.5 py-2.5 opacity-0" style={a('hwRise', 2.6)}>
        <Mark size={16} />
        <p className={`text-[12px] ${T2}`}>
          Harvin will fill <span className={`font-semibold ${T1}`}>2 empty</span> and <span className={`font-semibold ${T1}`}>3 half-filled</span> columns for you.
        </p>
      </div>
    </div>
  );
}

/* A3 — gaps filled, then ranked against the Company Profile */
const RANK: { name: string; ind: [string, boolean]; size: [string, boolean]; ctry: [string, boolean] }[] = [
  // [value, was it a gap?]
  { name: 'Etsy', ind: ['Online marketplace', true], size: ['1K–5K', false], ctry: ['US', true] },
  { name: 'Mailchimp', ind: ['Email marketing', false], size: ['1K–5K', true], ctry: ['US', false] },
  { name: 'DoorDash', ind: ['Delivery marketplace', true], size: ['10K+', false], ctry: ['US', true] },
  { name: 'Starbucks', ind: ['Coffee retail', false], size: ['10K+', true], ctry: ['US', false] },
  { name: 'Instacart', ind: ['Grocery delivery', true], size: ['1K–5K', true], ctry: ['US', false] },
];
const RANK_ORDER = [...RANK].sort((x, y) => CO[y.name].fit - CO[x.name].fit).map((r) => r.name);
const RANK_ROW = 44;
const RANK_GRID = 'grid grid-cols-[136px_150px_70px_52px_1fr] items-center gap-2';
const T_SCORE = 3.0;
const T_SORT = 4.6;

function GapCell({ v, gap, at }: { v: string; gap: boolean; at: number }) {
  if (!gap) return <span className={`truncate ${T2}`}>{v}</span>;
  return (
    <span className="relative -mx-1.5 truncate rounded px-1.5 py-0.5" style={{ animation: `hwFlash .9s ease-out ${at}s both` }}>
      <Swap at={at} from={<span className="text-amber-600 dark:text-amber-300/80">— empty</span>} to={<span className={`font-medium ${T1}`}>{v}</span>} />
    </span>
  );
}

function SceneRank() {
  let gapN = 0;
  return (
    <div className="absolute inset-4">
      <div className="flex h-8 items-center justify-between">
        <p className="grid text-[12.5px]">
          <span className={`flex items-center gap-1.5 ${T2} [grid-area:1/1]`} style={a('hwOut', T_SCORE - 0.1, 0.2)}>
            <Loader2 size={13} className="animate-spin text-ember-500" aria-hidden="true" /> Filling the gaps…
          </span>
          <span className={`flex items-center gap-1.5 ${T2} opacity-0 [grid-area:1/1]`} style={a('hwIn', T_SCORE)}>
            <Mark size={13} /> Ranked against your <span className={`font-semibold ${T1}`}>Company Profile</span>
          </span>
        </p>
        <span className={`text-[11px] ${T3} opacity-0`} style={a('hwIn', T_SORT + 0.4)}>Sorted by fit ↓</span>
      </div>

      <div className={`${RANK_GRID} mt-2 border-b ${LINE} px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${T3}`}>
        <span>Company</span><span>Industry</span><span>Size</span><span>HQ</span><span>Fit</span>
      </div>

      <div className="relative overflow-hidden" style={{ height: RANK.length * RANK_ROW }}>
        {/* research beam sweeping the table while gaps fill */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-transparent via-ember-400/[0.12] to-transparent" style={{ animation: `hwBeam 2.4s linear .35s both` }} />
        {RANK.map((r, i) => {
          const dy = (RANK_ORDER.indexOf(r.name) - i) * RANK_ROW;
          const nextGap = () => 0.5 + gapN++ * 0.22;
          return (
            <div
              key={r.name}
              className={`${RANK_GRID} absolute inset-x-0 border-b ${LINE} px-3 text-[12px]`}
              style={{ top: i * RANK_ROW, height: RANK_ROW, '--dy': `${dy}px`, animation: `hwMoveY .75s ${EASE} ${T_SORT + i * 0.04}s both` } as React.CSSProperties}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Logo name={r.name} />
                <span className={`truncate font-semibold ${T1}`}>{r.name}</span>
              </span>
              <GapCell v={r.ind[0]} gap={r.ind[1]} at={r.ind[1] ? nextGap() : 0} />
              <GapCell v={r.size[0]} gap={r.size[1]} at={r.size[1] ? nextGap() : 0} />
              <GapCell v={r.ctry[0]} gap={r.ctry[1]} at={r.ctry[1] ? nextGap() : 0} />
              <span className="opacity-0" style={a('hwPop', T_SCORE + 0.25 + i * 0.15, 0.35)}>
                <Fit fit={CO[r.name].fit} />
              </span>
            </div>
          );
        })}
      </div>

      <p className={`mt-3 flex items-center gap-4 text-[11px] ${T3} opacity-0`} style={a('hwIn', T_SORT + 0.6)}>
        <span><span className="font-semibold text-emerald-700 dark:text-emerald-300">186</span> Strong</span>
        <span><span className="font-semibold text-amber-700 dark:text-amber-300">212</span> Mid</span>
        <span><span className={`font-semibold ${T1}`}>102</span> Low</span>
        <span className={T4}>across all 500 accounts</span>
      </p>
    </div>
  );
}

/* A4 — the Lists tab: filter by fit tier, select, find leads */
const ALL_ROWS = ['Etsy', 'Mailchimp', 'DoorDash', 'Starbucks'];
const STRONG_ROWS = ['Etsy', 'eBay', 'DoorDash', 'Instacart'];
const LIST_GRID = 'grid grid-cols-[24px_1fr_130px_70px_110px] items-center gap-2';

function ListRow({ name, top, checkAt, fit }: { name: string; top: number; checkAt?: number; fit?: number }) {
  const c = CO[name];
  return (
    <div className={`${LIST_GRID} absolute inset-x-4 h-9 border-b ${LINE} px-2 text-[12px]`} style={{ top }}>
      {checkAt !== undefined && <span aria-hidden="true" className="absolute inset-0 bg-ember-500/[0.05] opacity-0" style={a('hwShow', checkAt, 0.3)} />}
      <span className="relative"><Box at={checkAt} /></span>
      <span className="relative flex min-w-0 items-center gap-2">
        <Logo name={name} />
        <span className={`truncate font-semibold ${T1}`}>{name}</span>
      </span>
      <span className={`relative truncate ${T3}`}>{c.desc}</span>
      <span className={`relative ${T3}`}>{c.size}</span>
      <span className="relative"><Fit fit={fit ?? c.fit} /></span>
    </div>
  );
}

function FitPill({ label, n, x, w, activeAt, inactiveAt, dot }: { label: string; n: number; x: number; w: number; activeAt?: number; inactiveAt?: number; dot?: string }) {
  return (
    <span className={`absolute top-[96px] flex h-7 items-center justify-center gap-1.5 rounded-full border ${LINE2} text-[11.5px] ${T2}`} style={{ left: x, width: w }}>
      {activeAt !== undefined && (
        <span
          className="absolute inset-[-1px] rounded-full border border-ember-500 bg-ember-500/10 opacity-0"
          style={{ animation: inactiveAt !== undefined ? `hwShow .2s ${activeAt}s both, hwOut .2s ${inactiveAt}s forwards` : `hwShow .2s ${activeAt}s both` }}
        />
      )}
      {dot && <span className={`relative h-1.5 w-1.5 rounded-full ${dot}`} />}
      <span className="relative font-medium">{label}</span>
      <span className={`relative tabular-nums ${T4}`}>{n}</span>
    </span>
  );
}

/** Floating selection bar + Find leads button. */
function SelectionBar({ at, pressAt, children }: { at: number; pressAt: number; children: React.ReactNode }) {
  return (
    <>
      <div className={`absolute inset-x-4 bottom-4 flex h-11 items-center rounded-[12px] border ${LINE2} ${PANEL} px-3.5 opacity-0 ${SH_CARD}`} style={a('hwRise', at)}>
        <p className={`text-[12px] ${T2}`}>{children}</p>
      </div>
      <Action at={pressAt} className="bottom-[22px] right-[26px] h-8 w-[104px] text-[12px] opacity-0" style={a('hwRise', at)}>
        <Search size={12} aria-hidden="true" /> Find leads
      </Action>
    </>
  );
}

function ScenePickAccounts() {
  const T_STRONG = 0.95;
  const T_ALL = 2.2;
  const T_GO = 3.8;
  return (
    <>
      <AppTabs active="Lists" />
      <div className="absolute left-4 right-4 top-[54px] flex items-center justify-between">
        <p className={`text-[13.5px] font-semibold ${T1}`}>accounts_q4</p>
        <p className={`text-[11px] ${T3}`}>500 accounts · ranked by fit</p>
      </div>

      <FitPill label="All" n={500} x={16} w={72} activeAt={0} inactiveAt={T_STRONG} />
      <FitPill label="Strong fit" n={186} x={96} w={112} activeAt={T_STRONG} dot="bg-emerald-500" />
      <FitPill label="Mid fit" n={212} x={216} w={100} dot="bg-amber-500" />
      <FitPill label="Low fit" n={102} x={324} w={100} dot="bg-[rgb(var(--ink)/0.3)]" />

      <div className={`${LIST_GRID} absolute inset-x-4 top-[136px] h-7 border-b ${LINE} px-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${T3}`}>
        <Box at={T_ALL} />
        <span>Company</span><span>Industry</span><span>Size</span><span>Fit</span>
      </div>

      <div style={a('hwOut', T_STRONG + 0.1, 0.2)}>
        {ALL_ROWS.map((n, i) => <ListRow key={n} name={n} top={164 + i * 36} />)}
      </div>
      {STRONG_ROWS.map((n, i) => (
        <div key={n} className="opacity-0" style={a('hwIn', T_STRONG + 0.25 + i * 0.07)}>
          <ListRow name={n} top={164 + i * 36} checkAt={T_ALL + 0.1 + i * 0.08} />
        </div>
      ))}

      <SelectionBar at={T_ALL + 0.4} pressAt={T_GO}>
        <span className={`font-semibold ${T1}`}><Count to={186} at={T_ALL + 0.4} dur={0.8} /></span> Strong-fit accounts selected
      </SelectionBar>

      <Cursor pts={[[0, 470, 300], [0.85, 150, 110, true], [1.3, 150, 110], [2.1, 32, 150, true], [2.6, 32, 150], [3.7, 522, 334, true], [6, 522, 334]]} />
    </>
  );
}

/* A5 / B4 — role priority + leads per account */
const ROLES_START = ['VP Finance', 'CFO', 'Head of Payments', 'Finance Director'];
const ROLE_FN: Record<string, string> = { 'VP Finance': 'Finance · VP', CFO: 'Finance · C-level', 'Head of Payments': 'Payments · Head', 'Finance Director': 'Finance · Director' };
const ROLE_H = 42;

function SceneLeads({ forWhat, total }: { forWhat: string; total: number }) {
  const T_DRAG = 1.0;
  const T_PLUS = [2.6, 3.1];
  const T_GO = 4.2;
  return (
    <>
      <div className="absolute left-4 right-4 top-4">
        <p className={`text-[14px] font-semibold ${T1}`}>Find leads</p>
        <p className={`text-[11.5px] ${T3}`}>{forWhat}</p>
      </div>

      <Lbl className="absolute left-4 top-[64px]">Role priority</Lbl>
      <p className={`absolute left-[120px] top-[63px] text-[10.5px] ${T4}`}>Harvin searches in this order</p>
      {ROLES_START.map((_, i) => (
        <span key={i} className={`absolute left-4 grid h-9 w-6 place-items-center font-mono text-[11px] ${EMBER_T}`} style={{ top: 88 + i * ROLE_H }}>{i + 1}</span>
      ))}
      {ROLES_START.map((r, i) => {
        const dy = r === 'CFO' ? -ROLE_H : r === 'VP Finance' ? ROLE_H : 0;
        const dragged = r === 'CFO';
        return (
          <div
            key={r}
            className={`absolute left-[44px] w-[316px] ${dragged ? 'z-10' : ''}`}
            style={{
              top: 88 + i * ROLE_H,
              '--dy': `${dy}px`,
              animation: dy ? `hwMoveY ${dragged ? 0.8 : 0.4}s cubic-bezier(.45,0,.25,1) ${dragged ? T_DRAG : T_DRAG + 0.3}s both` : undefined,
            } as React.CSSProperties}
          >
            <div
              className={`flex h-9 items-center gap-2 rounded-[10px] border px-2.5 text-[12px] ${PANEL} ${dragged ? 'border-ember-500/60' : LINE}`}
              style={dragged ? { animation: `hwLift .9s ease-in-out ${T_DRAG - 0.05}s both` } : undefined}
            >
              <GripVertical size={14} className={T4} aria-hidden="true" />
              <span className={`flex-1 font-semibold ${T1}`}>{r}</span>
              <span className={`text-[10.5px] ${T3}`}>{ROLE_FN[r]}</span>
            </div>
          </div>
        );
      })}

      <div className={`absolute left-[380px] right-4 top-[88px] h-[162px] rounded-[12px] border ${LINE} ${PANEL} p-3`}>
        <Lbl>Leads per account</Lbl>
        <p className={`mt-[52px] text-[10.5px] ${T3}`}>Up to 10 per account</p>
        <div className={`mt-3 space-y-1.5 text-[11.5px] ${T2}`}>
          <p className="flex items-center gap-2"><Box at={0} /> Work email</p>
          <p className="flex items-center gap-2"><Box at={0} /> Phone number</p>
        </div>
      </div>
      <span className={`absolute left-[392px] top-[128px] grid h-7 w-7 place-items-center rounded-md border ${LINE2} ${T3}`}><Minus size={13} aria-hidden="true" /></span>
      <span className={`absolute left-[424px] top-[128px] grid h-7 w-12 place-items-center rounded-md border ${LINE2} ${FILL} text-[13px] font-semibold tabular-nums ${T1}`}>
        <Swap at={T_PLUS[0]} from="1" to={<Swap at={T_PLUS[1]} from="2" to="3" />} />
      </span>
      <span className={`absolute left-[476px] top-[128px] grid h-7 w-7 place-items-center rounded-md border ${LINE2} ${T2}`}>
        <Plus size={13} aria-hidden="true" />
        <span className="absolute inset-0 rounded-md bg-ember-500/20 opacity-0" style={{ animation: `hwShow .08s ${T_PLUS[0]}s both, hwOut .25s ${T_PLUS[0] + 0.1}s forwards` }} />
      </span>
      {/* 3 of a possible 10 */}
      <span className="absolute left-[392px] top-[164px] block h-1 w-[180px] overflow-hidden rounded-full bg-[rgb(var(--ink)/0.08)]">
        <span className="absolute inset-y-0 left-0 w-[10%] rounded-full bg-ember-500" />
        <span className="absolute inset-y-0 left-0 w-[20%] rounded-full bg-ember-500 opacity-0" style={a('hwShow', T_PLUS[0], 0.25)} />
        <span className="absolute inset-y-0 left-0 w-[30%] rounded-full bg-ember-500 opacity-0" style={a('hwShow', T_PLUS[1], 0.25)} />
      </span>

      <p className="absolute bottom-[26px] left-4 grid text-[12px]">
        <span className={`${T3} [grid-area:1/1]`} style={a('hwOut', T_GO + 0.1, 0.2)}>Invalid contacts are refunded as credits.</span>
        <span className={`flex items-center gap-1.5 ${T2} opacity-0 [grid-area:1/1]`} style={a('hwIn', T_GO + 0.2)}>
          <Loader2 size={13} className="animate-spin text-ember-500" aria-hidden="true" />
          Finding leads… <span className={`font-semibold ${T1}`}><Count to={total} at={T_GO + 0.3} dur={1.8} /></span> found
        </span>
      </p>
      <Action at={T_GO} className="bottom-4 right-4 h-10 w-[140px] text-[12.5px]" style={{ animation: `hwGlow 1.4s ease-in-out ${T_GO - 1.2}s 1` }}>
        <Search size={13} aria-hidden="true" /> Find leads
      </Action>

      <Cursor
        pts={[
          [0, 300, 340], [0.8, 62, 148, true], [1.0, 62, 148], [1.8, 62, 106], [2.1, 62, 106],
          [2.6, 490, 142, true], [2.8, 490, 142], [3.1, 490, 142, true], [3.3, 490, 142],
          [4.2, 514, 336, true], [6.5, 514, 336],
        ]}
      />
    </>
  );
}

/* A6 / B5 — accounts and their leads, together in one list */
type ListAcc = { name: string; fit: number; leads: { role: string; phone: boolean }[]; more?: number };

/** Lead names are blurred: these are real companies, the people are not shown. */
const BLUR_NAMES = ['Jordan Avery', 'Sam Patel', 'Riley Chen', 'Morgan Lee'];

function SceneList({ listName, accounts, leads, rows }: { listName: string; accounts: number; leads: number; rows: ListAcc[] }) {
  let k = 0;
  let b = 0;
  return (
    <>
      <AppTabs active="Lists" />
      <div className="absolute left-4 right-4 top-[52px] flex items-center justify-between opacity-0" style={a('hwIn', 0.1)}>
        <div>
          <p className={`text-[13.5px] font-semibold ${T1}`}>{listName}</p>
          <p className={`text-[11px] ${T3}`}>
            <span className={`font-semibold ${T2}`}><Count to={accounts} at={0.2} dur={0.9} /></span> accounts ·{' '}
            <span className={`font-semibold ${T2}`}><Count to={leads} at={0.2} dur={1.2} /></span> leads · all in one list
          </p>
        </div>
        <Badge at={0.5}><Check size={11} strokeWidth={3} aria-hidden="true" /> Ready</Badge>
      </div>

      <div className={`absolute left-4 right-4 top-[98px] overflow-hidden rounded-[12px] border ${LINE} ${PANEL}`}>
        {rows.map((acc) => (
          <div key={acc.name} className={`border-b ${LINE} last:border-b-0`}>
            <div className={`flex h-[34px] items-center gap-2.5 ${FILL} px-3 text-[12px] opacity-0`} style={a('hwIn', 0.3 + k++ * 0.15)}>
              <ChevronDown size={13} className={`${T3} ${acc.more ? '-rotate-90' : ''}`} aria-hidden="true" />
              <Logo name={acc.name} size={20} />
              <span className={`flex-1 font-semibold ${T1}`}>{acc.name}</span>
              {acc.more && <span className={`text-[11px] ${T3}`}>{acc.more} leads</span>}
              <Fit fit={acc.fit} />
            </div>
            {acc.leads.map((l) => (
              <div key={l.role} className="flex h-[28px] items-center gap-2.5 pl-[38px] pr-3 text-[11.5px] opacity-0" style={a('hwIn', 0.3 + k++ * 0.15)}>
                <span className={`grid h-5 w-5 place-items-center rounded-full bg-[rgb(var(--ink)/0.08)] ${T3}`}>
                  <span className="h-2 w-2 rounded-full bg-current" />
                </span>
                <span className={`w-[96px] select-none truncate font-medium blur-[3.5px] ${T1}`} aria-hidden="true">{BLUR_NAMES[b++ % BLUR_NAMES.length]}</span>
                <span className={`flex-1 truncate ${T2}`}>{l.role}</span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-300"><Mail size={11} aria-hidden="true" /><Check size={10} strokeWidth={3} aria-hidden="true" /></span>
                <span className={`flex w-8 items-center gap-1 ${l.phone ? 'text-emerald-600 dark:text-emerald-300' : T4}`}>
                  <Phone size={11} aria-hidden="true" />
                  {l.phone && <Check size={10} strokeWidth={3} aria-hidden="true" />}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-end gap-2 opacity-0" style={a('hwRise', 1.6)}>
        <span className={`mr-auto text-[11px] ${T3}`}>Fit tier, leads and account stay together</span>
        <span className={`inline-flex h-8 items-center gap-1.5 rounded-btn border ${LINE2} ${PANEL} px-3 text-[11.5px] font-semibold ${T2}`}>
          <Download size={12} aria-hidden="true" /> Export CSV
        </span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-btn bg-ember-600 px-3 text-[11.5px] font-semibold text-pure" style={{ animation: `hwGlow 1.6s ease-in-out 2.2s infinite` }}>
          <RefreshCw size={12} aria-hidden="true" /> Sync to CRM
        </span>
      </div>
    </>
  );
}

const LIST_A: ListAcc[] = [
  { name: 'Etsy', fit: 92, leads: [{ role: 'CFO', phone: true }, { role: 'VP Finance', phone: true }] },
  { name: 'eBay', fit: 90, leads: [{ role: 'CFO', phone: false }, { role: 'Head of Payments', phone: true }] },
  { name: 'DoorDash', fit: 88, leads: [], more: 3 },
];
const LIST_B: ListAcc[] = [
  { name: 'Nike', fit: 93, leads: [{ role: 'CFO', phone: true }, { role: 'VP Finance', phone: true }] },
  { name: 'Starbucks', fit: FIT_B.Starbucks, leads: [{ role: 'VP Finance', phone: false }, { role: 'Head of Payments', phone: true }] },
  { name: "Macy's", fit: 88, leads: [], more: 3 },
];

/* ══ FLOW B · BUILD FROM SCRATCH ══════════════════════════════════════════ */

function Field({ x, y, w, h = 30, children, className = '' }: { x: number; y: number; w: number; h?: number; children?: React.ReactNode; className?: string }) {
  return (
    <span className={`absolute flex items-center gap-1.5 rounded-md border ${LINE2} ${PANEL} px-2.5 text-[11.5px] ${T3} ${className}`} style={{ left: x, top: y, width: w, height: h }}>
      {children}
    </span>
  );
}
const Chip = ({ children, at }: { children: React.ReactNode; at: number }) => (
  <span className={`whitespace-nowrap rounded-full border ${LINE2} bg-[rgb(var(--ink)/0.06)] px-2 py-[2px] text-[11px] font-medium ${T1} opacity-0`} style={a('hwPop', at, 0.3)}>
    {children}
  </span>
);
/** Focus ring that lights a field while the cursor is working in it. */
const Focus = ({ from, to }: { from: number; to: number }) => (
  <span className="pointer-events-none absolute inset-[-1px] rounded-md border border-ember-500 opacity-0 shadow-[0_0_0_3px_rgb(var(--ember-400)/0.15)]" style={{ animation: `hwShow .15s ${from}s both, hwOut .2s ${to}s forwards` }} />
);

/* B1 — target companies form (mirrors the app's "Target companies" step) */
function SceneTarget() {
  const NAME = 'Consumer brands in the US';
  const T_TYPE = 0.75;
  const T_IND = 2.6;
  const T_MIN = 3.6;
  const T_MAX = 4.1;
  const T_GEO = 4.8;
  const T_NEXT = 6.0;
  return (
    <>
      <Lbl className="absolute left-4 top-4">Building this list for</Lbl>
      <span className={`absolute left-4 top-[36px] inline-flex h-7 items-center gap-1 rounded-full border border-ember-500 bg-ember-500/10 px-3 text-[11.5px] font-medium ${EMBER_T}`}>
        <Check size={12} strokeWidth={3} aria-hidden="true" /> Your company (you)
      </span>
      <span className={`absolute left-[172px] top-[36px] inline-flex h-7 items-center gap-1 rounded-full border border-dashed ${LINE2} px-3 text-[11.5px] ${T3}`}>
        <Plus size={12} aria-hidden="true" /> Add a company profile
      </span>

      <p className={`absolute left-4 top-[72px] text-[11px] font-semibold ${EMBER_T}`}>List name</p>
      <Field x={16} y={90} w={380}>
        <Focus from={T_TYPE - 0.15} to={T_IND - 0.3} />
        <span style={a('hwOut', T_TYPE, 0.1)}>Name this Target Profile, e.g. D2C brands in India</span>
        <span className={`absolute left-2.5 ${T1}`}><Typed text={NAME} start={T_TYPE} /></span>
      </Field>
      <span className={`absolute right-4 top-[90px] inline-flex h-[30px] items-center gap-1 rounded-md border ${LINE2} ${PANEL} px-2.5 text-[11.5px] ${T2}`}>
        <Plus size={12} aria-hidden="true" /> Add premium criterion
      </span>

      <div className={`absolute left-4 top-[134px] h-[68px] w-[268px] rounded-[10px] border ${LINE} p-2.5`}>
        <p className={`text-[11.5px] font-semibold ${T1}`}>Choose industries</p>
      </div>
      <Field x={26} y={160} w={248} h={32}>
        <Focus from={T_IND - 0.05} to={T_MIN - 0.3} />
        <span style={a('hwOut', T_IND + 0.1, 0.1)}>Add industries</span>
        <span className="absolute left-2 flex gap-1">
          <Chip at={T_IND + 0.15}>Retail</Chip>
          <Chip at={T_IND + 0.45}>Apparel &amp; footwear</Chip>
        </span>
        <ChevronDown size={13} className={`ml-auto ${T3}`} aria-hidden="true" />
      </Field>
      <span className={`absolute left-[288px] top-[152px] grid h-7 w-7 place-items-center rounded-full border ${LINE2} ${PANEL} text-[9.5px] font-bold ${T3}`}>OR</span>
      <div className={`absolute left-[320px] right-4 top-[134px] h-[68px] rounded-[10px] border ${LINE} p-2.5 opacity-60`}>
        <p className={`text-[11.5px] font-semibold ${T1}`}>Lookalike company</p>
        <span className={`mt-1.5 flex h-[26px] items-center rounded-md border ${LINE} px-2 text-[11px] ${T4}`}>e.g. amoeba.com</span>
      </div>

      {[
        { y: 214, label: 'Company size' },
        { y: 254, label: 'Geography' },
        { y: 294, label: 'Annual revenue' },
      ].map((r) => (
        <p key={r.label} className={`absolute left-4 text-[12px] font-medium ${T2}`} style={{ top: r.y + 7 }}>{r.label}</p>
      ))}
      <Field x={140} y={214} w={120}>
        <Focus from={T_MIN - 0.05} to={T_MAX - 0.1} />
        <Swap at={T_MIN + 0.1} from="No minimum" to={<span className={T1}>1,000</span>} />
        <ChevronDown size={13} className={`ml-auto ${T3}`} aria-hidden="true" />
      </Field>
      <span className={`absolute left-[268px] top-[221px] text-[11px] ${T4}`}>to</span>
      <Field x={288} y={214} w={120}>
        <Focus from={T_MAX - 0.05} to={T_GEO - 0.2} />
        <Swap at={T_MAX + 0.1} from="No maximum" to={<span className={T1}>100,000</span>} />
        <ChevronDown size={13} className={`ml-auto ${T3}`} aria-hidden="true" />
      </Field>
      <Field x={140} y={254} w={444}>
        <Focus from={T_GEO - 0.05} to={T_NEXT - 0.4} />
        <span style={a('hwOut', T_GEO + 0.1, 0.1)}>Add countries or regions</span>
        <span className="absolute left-2"><Chip at={T_GEO + 0.15}>United States</Chip></span>
        <ChevronDown size={13} className={`ml-auto ${T3}`} aria-hidden="true" />
      </Field>
      <Field x={140} y={294} w={120}>No minimum<ChevronDown size={13} className="ml-auto" aria-hidden="true" /></Field>
      <span className={`absolute left-[268px] top-[301px] text-[11px] ${T4}`}>to</span>
      <Field x={288} y={294} w={120}>No maximum<ChevronDown size={13} className="ml-auto" aria-hidden="true" /></Field>

      <p className={`absolute bottom-[24px] left-4 text-[10.5px] ${T4}`}>Leave a filter empty to skip it.</p>
      <Action at={T_NEXT} className="bottom-4 right-4 h-8 w-[104px] text-[12px]">
        Next <ArrowRight size={12} aria-hidden="true" />
      </Action>

      <Cursor
        pts={[
          [0, 520, 340], [0.55, 120, 105, true], [T_TYPE + 1.5, 120, 105],
          [T_IND, 150, 176, true], [T_IND + 0.6, 150, 176],
          [T_MIN, 200, 229, true], [T_MIN + 0.15, 200, 229],
          [T_MAX, 348, 229, true], [T_MAX + 0.2, 348, 229],
          [T_GEO, 260, 269, true], [T_GEO + 0.4, 260, 269],
          [T_NEXT, 530, 340, true], [7.2, 530, 340],
        ]}
      />
    </>
  );
}

/* B2 — review: optional premium criterion, optional Company Fit scoring */
const PREMIUM = [
  { name: 'Monthly active users (MAU)', hint: 'Product usage range' },
  { name: 'Store count', hint: 'Number of offline stores' },
  { name: 'Funding stage', hint: 'Seed, Series A, …' },
  { name: 'Category', hint: 'e.g. Skincare brand, Quick commerce' },
];
const MENU_TOP = 146;
const MENU_ROW = 38;

function SceneReview() {
  const T_OPEN = 0.9;
  const T_HOVER = 1.65;
  const T_PICK = 2.0;
  const T_FIT = 3.3;
  const T_GO = 4.5;
  const pick = 1; // Store count
  const pickY = MENU_TOP + 4 + pick * MENU_ROW + 19;
  return (
    <>
      <div className={`absolute left-4 right-4 top-4 rounded-[12px] border ${LINE} ${PANEL} px-3.5 py-3`}>
        <p className={`text-[13px] font-semibold ${T1}`}>Consumer brands in the US</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['Retail', 'Apparel & footwear', '1,000–100,000 employees', 'United States'].map((t) => (
            <span key={t} className={`rounded-full border ${LINE2} bg-[rgb(var(--ink)/0.05)] px-2 py-[2px] text-[11px] ${T2}`}>{t}</span>
          ))}
        </div>
      </div>

      {/* premium */}
      <div className={`absolute left-4 right-4 top-[104px] h-[96px] rounded-[12px] border ${LINE} ${PANEL} px-3.5 py-3`}>
        <p className={`flex items-center gap-2 text-[12.5px] font-semibold ${T1}`}>
          Premium criteria <span className={`rounded-full bg-[rgb(var(--ink)/0.06)] px-1.5 py-[1px] text-[10px] font-medium ${T3}`}>Optional</span>
        </p>
        <p className={`mt-0.5 text-[11px] ${T3}`}>Signals a database can&apos;t filter on, checked by Harvin&apos;s research.</p>
        <div className="mt-2.5 flex items-center gap-2 rounded-md border border-ember-500/40 bg-ember-500/[0.07] px-2.5 py-1.5 text-[11.5px] opacity-0" style={a('hwIn', T_PICK + 0.15)}>
          <Store size={13} className={EMBER_T} aria-hidden="true" />
          <span className={`font-semibold ${T1}`}>Store count</span>
          <span className={T3}>at least</span>
          <span className={`rounded border ${LINE2} ${PANEL} px-1.5 font-semibold tabular-nums ${T1}`}>
            <Typed text="100" start={T_PICK + 0.45} cps={8} />
          </span>
          <span className={T3}>stores</span>
          <span className={`ml-auto rounded bg-ember-500/15 px-1.5 text-[10px] font-semibold ${EMBER_T}`}>Premium</span>
        </div>
      </div>
      <span className={`absolute right-[28px] top-[114px] inline-flex h-7 items-center gap-1 rounded-md border ${LINE2} ${PANEL} px-2.5 text-[11px] ${T2}`}>
        <Plus size={12} aria-hidden="true" /> Add premium criterion
      </span>

      {/* company fit */}
      <div className={`absolute left-4 right-4 top-[212px] h-[64px] rounded-[12px] border ${LINE} ${PANEL} px-3.5 py-3`}>
        <p className={`flex items-center gap-2 text-[12.5px] font-semibold ${T1}`}>
          Score with Company Fit <span className={`rounded-full bg-[rgb(var(--ink)/0.06)] px-1.5 py-[1px] text-[10px] font-medium ${T3}`}>Optional</span>
        </p>
        <p className={`mt-0.5 text-[11px] ${T3}`}>Rank every company Strong, Mid or Low against your Company Profile.</p>
      </div>
      <span className="absolute right-[30px] top-[234px] h-5 w-9 rounded-full bg-[rgb(var(--ink)/0.15)]">
        <span className="absolute inset-0 rounded-full bg-ember-500 opacity-0" style={a('hwShow', T_FIT, 0.2)} />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow" style={a('hwKnob', T_FIT, 0.25)} />
      </span>

      {/* the premium menu */}
      <div
        className={`absolute right-[28px] z-20 w-[250px] rounded-[12px] border ${LINE2} bg-[var(--menu)] p-1 opacity-0 shadow-[0_16px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)]`}
        style={{ top: MENU_TOP, transformOrigin: 'top right', animation: `hwMenu .25s ${EASE} ${T_OPEN + 0.1}s both, hwOut .15s ${T_PICK + 0.1}s forwards` }}
      >
        {PREMIUM.map((p, i) => (
          <div key={p.name} className="relative flex h-[38px] flex-col justify-center rounded-[8px] px-2.5">
            {i === pick && <span className="absolute inset-0 rounded-[8px] bg-[rgb(var(--ink)/0.07)] opacity-0" style={a('hwShow', T_HOVER, 0.12)} />}
            <span className={`relative text-[11.5px] font-semibold ${T1}`}>{p.name}</span>
            <span className={`relative truncate text-[10.5px] ${T3}`}>{p.hint}</span>
          </div>
        ))}
      </div>

      <p className="absolute bottom-[26px] left-4 grid text-[12px]">
        <span className={`${T3} [grid-area:1/1]`} style={a('hwOut', T_GO + 0.1, 0.2)}>4 filters · 1 premium criterion · scoring on</span>
        <span className={`flex items-center gap-1.5 ${T2} opacity-0 [grid-area:1/1]`} style={a('hwIn', T_GO + 0.2)}>
          <Loader2 size={13} className="animate-spin text-ember-500" aria-hidden="true" /> Finding companies…
        </span>
      </p>
      <Action at={T_GO} className="bottom-4 right-4 h-10 w-[150px] text-[12.5px]">
        <Search size={13} aria-hidden="true" /> Find companies
      </Action>

      <Cursor
        pts={[
          [0, 420, 340], [T_OPEN, 505, 128, true], [T_OPEN + 0.3, 505, 128],
          [T_HOVER, 430, pickY], [T_PICK, 430, pickY, true],
          [T_FIT - 0.6, 470, 205], [T_FIT, 556, 244, true], [T_FIT + 0.4, 556, 244],
          [T_GO, 510, 336, true], [6.4, 510, 336],
        ]}
      />
    </>
  );
}

/* B3 — pick which found companies to find leads for */
const FOUND = ['Nike', 'Starbucks', "Macy's", 'Under Armour', 'New Balance'];

function ScenePickCompanies() {
  const T_RES = 0.9;
  const CHECKS = [1.6, 2.1, 2.6];
  const T_GO = 3.9;
  return (
    <>
      <div className="absolute left-4 right-4 top-4 flex items-end justify-between">
        <div>
          <p className={`text-[13.5px] font-semibold ${T1}`}>
            Found <Count to={248} at={0.1} dur={1} /> companies
          </p>
          <p className={`text-[11px] ${T3}`}>100+ stores · ranked by Company Fit</p>
        </div>
        <p className={`flex gap-3 text-[11px] ${T3} opacity-0`} style={a('hwIn', T_RES)}>
          <span><span className="font-semibold text-emerald-700 dark:text-emerald-300">64</span> Strong</span>
          <span><span className="font-semibold text-amber-700 dark:text-amber-300">112</span> Mid</span>
          <span><span className={`font-semibold ${T1}`}>72</span> Low</span>
        </p>
      </div>

      <div className={`${LIST_GRID} absolute inset-x-4 top-[66px] h-7 border-b ${LINE} px-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${T3}`}>
        <Box />
        <span>Company</span><span>Industry</span><span>Size</span><span>Fit</span>
      </div>

      {/* loading skeleton while Harvin researches */}
      <div style={a('hwOut', T_RES, 0.2)}>
        {FOUND.map((n, i) => (
          <div key={n} className="absolute inset-x-6 flex h-9 items-center gap-3" style={{ top: 94 + i * 36 }}>
            <span className="hw-skel h-4 w-4 rounded" />
            <span className="hw-skel h-6 w-6 rounded-md" />
            <span className="hw-skel h-3 w-28 rounded" />
            <span className="hw-skel ml-auto h-3 w-16 rounded" />
          </div>
        ))}
      </div>
      {FOUND.map((n, i) => (
        <div key={n} className="opacity-0" style={a('hwIn', T_RES + 0.05 + i * 0.08)}>
          <ListRow name={n} top={94 + i * 36} checkAt={CHECKS[i]} fit={FIT_B[n]} />
        </div>
      ))}

      <SelectionBar at={CHECKS[0] + 0.15} pressAt={T_GO}>
        <span className={`inline-grid font-semibold ${T1}`}>
          <Swap at={CHECKS[1]} from="1" to={<Swap at={CHECKS[2]} from="2" to="3" />} />
        </span>{' '}
        companies selected
      </SelectionBar>

      <Cursor pts={[[0, 470, 330], [CHECKS[0], 32, 112, true], [CHECKS[0] + 0.15, 32, 112], [CHECKS[1], 32, 148, true], [CHECKS[1] + 0.15, 32, 148], [CHECKS[2], 32, 184, true], [CHECKS[2] + 0.4, 32, 184], [T_GO, 522, 334, true], [5.8, 522, 334]]} />
    </>
  );
}

/* ══ FLOW C · FIND LOOK-ALIKES ════════════════════════════════════════════ */

/* C1 — paste a company's website; Harvin reads what it does */
const SEED_TRAITS = [
  { k: 'What it does', v: 'Cloud data platform' },
  { k: 'Who it sells to', v: 'Data and engineering teams' },
  { k: 'Business model', v: 'B2B SaaS, usage-based' },
];

function SceneSeed() {
  const T_TYPE = 0.7;
  const T_GO = 2.0;
  const T_READ = 2.5;
  const T_CARD = 3.4;
  return (
    <>
      <div className="absolute left-4 right-4 top-4">
        <p className={`text-[14px] font-semibold ${T1}`}>Find look-alikes</p>
        <p className={`text-[11.5px] ${T3}`}>Start from a company you already want more of</p>
      </div>

      <p className={`absolute left-4 top-[66px] text-[11px] font-semibold ${EMBER_T}`}>Company website</p>
      <Field x={16} y={84} w={410} h={36} className="text-[13px]">
        <Focus from={T_TYPE - 0.15} to={T_GO + 0.2} />
        <Globe size={14} className={T3} aria-hidden="true" />
        <span style={a('hwOut', T_TYPE, 0.1)}>Paste a company URL, e.g. acme.com</span>
        <span className={`absolute left-[34px] font-medium ${T1}`}><Typed text="snowflake.com" start={T_TYPE} cps={14} /></span>
      </Field>
      <Action at={T_GO} className="right-4 top-[84px] h-9 w-[150px] text-[12px]" style={{ animation: `hwGlow 1.2s ease-in-out ${T_GO - 1}s 1` }}>
        <Sparkles size={13} aria-hidden="true" /> Find look-alikes
      </Action>

      {/* Harvin reads the site */}
      <p className={`absolute left-4 top-[136px] flex items-center gap-1.5 text-[11.5px] ${T2} opacity-0`} style={{ animation: `hwShow .2s ${T_READ}s both, hwOut .2s ${T_CARD}s forwards` }}>
        <Loader2 size={13} className="animate-spin text-ember-500" aria-hidden="true" /> Reading snowflake.com…
      </p>

      <div className={`absolute left-4 right-4 top-[134px] rounded-[12px] border ${LINE} ${PANEL} p-3.5 opacity-0 ${SH_CARD}`} style={a('hwRise', T_CARD, 0.5)}>
        <div className="flex items-center gap-2.5">
          <Logo name="Snowflake" size={30} />
          <div className="min-w-0 flex-1">
            <p className={`text-[13.5px] font-semibold ${T1}`}>Snowflake</p>
            <p className={`text-[11px] ${T3}`}>snowflake.com · 5K–10K employees</p>
          </div>
          <Badge at={T_CARD + 0.4}><Check size={11} strokeWidth={3} aria-hidden="true" /> Seed company</Badge>
        </div>
        <div className={`mt-3 grid grid-cols-3 gap-2 border-t ${LINE} pt-3`}>
          {SEED_TRAITS.map((t, i) => (
            <div key={t.k} className="opacity-0" style={a('hwIn', T_CARD + 0.35 + i * 0.15)}>
              <Lbl>{t.k}</Lbl>
              <p className={`mt-1 text-[11.5px] font-medium ${T1}`}>{t.v}</p>
            </div>
          ))}
        </div>
      </div>

      <Cursor pts={[[0, 470, 330], [0.5, 140, 102, true], [T_TYPE + 1, 140, 102], [T_GO, 520, 102, true], [T_GO + 0.3, 520, 102], [T_CARD + 1.2, 480, 300], [6.4, 480, 300]]} />
    </>
  );
}

/* C2 — similar companies, ranked; preview free, 5 credits per 1,000 to build */
const LOOKALIKES = [
  { name: 'Databricks', desc: 'Data and AI platform', sim: 96, why: 'Data platform · sells to data teams' },
  { name: 'ClickHouse', desc: 'Analytics database', sim: 92, why: 'Analytics database · usage-based' },
  { name: 'MongoDB', desc: 'Developer data platform', sim: 89, why: 'Database · sells to engineers' },
  { name: 'Elastic', desc: 'Search and analytics', sim: 85, why: 'Data search · B2B SaaS' },
  { name: 'Datadog', desc: 'Observability platform', sim: 81, why: 'Sells to engineering teams' },
];
const LOOKALIKE_TOTAL = 840;
const LOOKALIKE_GRID = 'grid grid-cols-[150px_1fr_118px] items-center gap-3';

function SceneLookalikes() {
  const T_RES = 0.9;
  const T_GO = 4.4;
  return (
    <>
      <div className="absolute left-4 right-4 top-4 flex items-start justify-between">
        <div>
          <p className={`flex items-center gap-1.5 text-[13.5px] font-semibold ${T1}`}>
            Look-alikes of <Logo name="Snowflake" size={18} /> Snowflake
          </p>
          <p className={`text-[11px] ${T3}`}>
            <span className={`font-semibold ${T2}`}><Count to={LOOKALIKE_TOTAL} at={0.1} dur={1.2} /></span> companies found · ranked by similarity
          </p>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[3px] text-[10.5px] font-semibold ${OK}`}>Preview free</span>
      </div>

      <div className={`${LOOKALIKE_GRID} absolute inset-x-4 top-[60px] h-7 border-b ${LINE} px-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${T3}`}>
        <span>Company</span><span>Why it's similar</span><span>Similarity</span>
      </div>

      <div style={a('hwOut', T_RES, 0.2)}>
        {LOOKALIKES.map((r, i) => (
          <div key={r.name} className="absolute inset-x-6 flex h-9 items-center gap-3" style={{ top: 92 + i * 38 }}>
            <span className="hw-skel h-6 w-6 rounded-md" />
            <span className="hw-skel h-3 w-24 rounded" />
            <span className="hw-skel ml-10 h-3 w-40 rounded" />
            <span className="hw-skel ml-auto h-2 w-20 rounded" />
          </div>
        ))}
      </div>
      {LOOKALIKES.map((r, i) => (
        <div key={r.name} className={`${LOOKALIKE_GRID} absolute inset-x-4 h-[38px] border-b ${LINE} px-2 text-[12px] opacity-0`} style={{ top: 92 + i * 38, ...a('hwIn', T_RES + 0.05 + i * 0.1) }}>
          <span className="flex min-w-0 items-center gap-2">
            <Logo name={r.name} size={22} />
            <span className="min-w-0">
              <span className={`block truncate font-semibold ${T1}`}>{r.name}</span>
              <span className={`block truncate text-[10px] ${T3}`}>{r.desc}</span>
            </span>
          </span>
          <span className={`truncate text-[11px] ${T2}`}>{r.why}</span>
          <span className="flex items-center gap-2">
            <span className="relative block h-1.5 flex-1 overflow-hidden rounded-full bg-[rgb(var(--ink)/0.08)]">
              <span className="absolute inset-y-0 left-0 origin-left rounded-full bg-ember-500" style={{ width: `${r.sim}%`, ...a('hwBar', T_RES + 0.2 + i * 0.1, 0.7) }} />
            </span>
            <span className={`w-8 text-right text-[11.5px] font-semibold tabular-nums ${T1}`}>{r.sim}%</span>
          </span>
        </div>
      ))}

      <div className={`absolute inset-x-4 bottom-4 flex h-11 items-center justify-between rounded-[10px] border ${LINE} ${FILL} pl-3 pr-1.5 opacity-0`} style={a('hwRise', T_RES + 0.9)}>
        <p className={`text-[11.5px] ${T2}`}>
          Build the list: <span className={`font-semibold ${T1}`}>5 credits per 1,000 companies</span>
          <span className={T3}> · {LOOKALIKE_TOTAL.toLocaleString('en-US')} companies</span>
        </p>
        <span className="relative inline-flex h-8 items-center gap-1.5 rounded-btn bg-ember-600 px-3 text-[11.5px] font-semibold text-pure shadow-[0_4px_14px_rgba(13,13,12,0.3)]" style={{ animation: `hwGlow 1.2s ease-in-out ${T_GO - 1.2}s 1` }}>
          Build list · 5 credits
          <span className="absolute inset-0 rounded-btn bg-white/30 opacity-0" style={pressFx(T_GO)} />
        </span>
      </div>

      <Cursor pts={[[0, 300, 330], [T_RES + 1.2, 420, 200], [T_GO - 0.9, 420, 200], [T_GO, 530, 340, true], [6.2, 530, 340]]} />
    </>
  );
}

const LIST_C: ListAcc[] = [
  { name: 'Databricks', fit: 94, leads: [{ role: 'VP Data Engineering', phone: true }, { role: 'Head of Data Platform', phone: false }] },
  { name: 'ClickHouse', fit: 90, leads: [{ role: 'VP Engineering', phone: true }, { role: 'Director of Data', phone: true }] },
  { name: 'MongoDB', fit: 87, leads: [], more: 3 },
];

/* ── Flows ─────────────────────────────────────────────────────────────── */

type Step = { label: string; ms: number; title: string; desc: string; render: () => React.ReactNode };

const FLOWS: { key: string; label: string; steps: Step[] }[] = [
  {
    key: 'scratch',
    label: 'Build from scratch',
    steps: [
      { label: 'Target companies', ms: 7400, title: 'Describe the companies you want', desc: 'Industries or a lookalike, then size, geography and revenue.', render: () => <SceneTarget /> },
      { label: 'Review', ms: 6600, title: 'Add a premium criterion and scoring', desc: 'Both optional: MAU, store count, funding stage or category, plus Company Fit.', render: () => <SceneReview /> },
      { label: 'Pick companies', ms: 6000, title: 'Pick the companies you want', desc: 'Select which accounts Harvin should find leads for.', render: () => <ScenePickCompanies /> },
      { label: 'People', ms: 6800, title: 'Prioritise roles, find up to 10 leads', desc: 'The right decision-makers, with work email and phone.', render: () => <SceneLeads forWhat="for 3 selected companies" total={9} /> },
      { label: 'List', ms: 6000, title: 'Your new list, ready to work', desc: 'Accounts and their leads together in one place.', render: () => <SceneList listName="Consumer brands in the US" accounts={3} leads={9} rows={LIST_B} /> },
    ],
  },
  {
    key: 'upload',
    label: 'Upload a list',
    steps: [
      { label: 'Upload', ms: 5600, title: 'Upload your sheet', desc: 'Drag a CSV or Excel file in straight from your computer.', render: () => <SceneUpload /> },
      { label: 'Detect columns', ms: 5200, title: 'Columns detected automatically', desc: 'Harvin shows which columns are complete, half filled or empty.', render: () => <SceneDetect /> },
      { label: 'Fill & rank', ms: 7000, title: 'Gaps filled, accounts ranked', desc: 'Every account is scored against your Company Profile.', render: () => <SceneRank /> },
      { label: 'Pick accounts', ms: 5600, title: 'Pick a fit tier in your list', desc: 'Choose Strong, Mid or Low-fit accounts to find leads for.', render: () => <ScenePickAccounts /> },
      { label: 'Find leads', ms: 6800, title: 'Prioritise roles, find up to 10 leads', desc: 'Set the order Harvin searches roles in and how many leads per account.', render: () => <SceneLeads forWhat="for 186 Strong-fit accounts" total={412} /> },
      { label: 'List', ms: 6000, title: 'Accounts and leads in one list', desc: 'Every account with its leads, ready to export or sync.', render: () => <SceneList listName="accounts_q4" accounts={186} leads={412} rows={LIST_A} /> },
    ],
  },
  {
    key: 'lookalike',
    label: 'Find look-alikes',
    steps: [
      { label: 'Company URL', ms: 6600, title: 'Paste a company you want more of', desc: 'Harvin reads the website to learn what the company does and who it sells to.', render: () => <SceneSeed /> },
      { label: 'Look-alikes', ms: 6400, title: 'Similar companies, ranked', desc: 'Each one shows why it matches. Previews are free; lists cost 5 credits per 1,000 companies.', render: () => <SceneLookalikes /> },
      { label: 'Find leads', ms: 6800, title: 'Prioritise roles, find up to 10 leads', desc: 'The right decision-makers inside every look-alike.', render: () => <SceneLeads forWhat={`for ${LOOKALIKE_TOTAL.toLocaleString('en-US')} look-alike companies`} total={960} /> },
      { label: 'List', ms: 6000, title: 'Your look-alike list, ready to work', desc: 'Accounts and their leads together in one place.', render: () => <SceneList listName="Look-alikes of Snowflake" accounts={LOOKALIKE_TOTAL} leads={960} rows={LIST_C} /> },
    ],
  },
];

/* ── The console ───────────────────────────────────────────────────────── */

/** Step number with a ring that fills over the step's dwell time. */
function StepDot({ n, active, done, ms, paused, reduced }: { n: number; active: boolean; done: boolean; ms: number; paused: boolean; reduced: boolean }) {
  return (
    <span className="relative grid h-[20px] w-[20px] flex-shrink-0 place-items-center">
      {active && !reduced && (
        <svg viewBox="0 0 20 20" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="10" cy="10" r="8" fill="none" stroke="rgb(var(--ink) / 0.12)" strokeWidth="2" />
          <circle
            cx="10" cy="10" r="8" fill="none" stroke="rgb(var(--ember-400))" strokeWidth="2" strokeLinecap="round" strokeDasharray="50.27"
            style={{ animation: `hwRingRun ${ms}ms linear both`, animationPlayState: paused ? 'paused' : 'running' }}
          />
        </svg>
      )}
      <span
        className={[
          'grid h-[16px] w-[16px] place-items-center rounded-full text-[9.5px] font-semibold',
          active ? 'bg-ember-600 text-pure' : done ? `bg-[rgb(var(--ink)/0.1)] ${T2}` : `border ${LINE2} ${T3}`,
        ].join(' ')}
      >
        {done ? <Check size={9} strokeWidth={3.2} aria-hidden="true" /> : n}
      </span>
    </span>
  );
}

function WorkflowConsole({ flowReq, onFlow }: { flowReq: { f: number; n: number }; onFlow: (f: number) => void }) {
  const [pos, setPos] = useState({ f: 0, s: 0 });
  const [hovered, setHovered] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [scale, setScale] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(pos);
  const remainingRef = useRef(FLOWS[0].steps[0].ms);

  const paused = hovered || offscreen;
  const flow = FLOWS[pos.f];
  const step = flow.steps[pos.s];

  const go = (f: number, s: number) => {
    posRef.current = { f, s };
    remainingRef.current = FLOWS[f].steps[s].ms;
    setPos({ f, s });
    onFlow(f);
  };

  // A click on one of the hero's "two ways" cards restarts that flow here.
  useEffect(() => {
    if (flowReq.n > 0) go(flowReq.f, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowReq]);
  const next = (p: { f: number; s: number }) =>
    p.s + 1 < FLOWS[p.f].steps.length ? go(p.f, p.s + 1) : go((p.f + 1) % FLOWS.length, 0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener('change', onMq);

    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.15 });
    if (rootRef.current) io.observe(rootRef.current);

    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / STAGE_W));
    if (stageBoxRef.current) ro.observe(stageBoxRef.current);

    return () => { mq.removeEventListener('change', onMq); io.disconnect(); ro.disconnect(); };
  }, []);

  // Advance after the step's remaining time; pausing banks what's left.
  useEffect(() => {
    if (paused || reduced) return;
    const at = pos;
    const started = performance.now();
    const t = setTimeout(() => next(at), Math.max(remainingRef.current, 0));
    return () => {
      clearTimeout(t);
      if (posRef.current === at) remainingRef.current -= performance.now() - started;
    };
  }, [pos, paused, reduced]);

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      // Off-screen freezes everything; hover only holds the step (timer + ring)
      // so a clicked step still plays its scene.
      className={`relative ${offscreen ? 'hw-paused' : ''}`}
    >
      <div
        className={`overflow-hidden rounded-[20px] border ${LINE2} ${PANEL}
                    shadow-[0_30px_80px_rgba(28,27,25,0.14)] dark:shadow-[0_30px_80px_rgba(0,0,0,0.6)]`}
      >
        {/* title bar + flow switch */}
        <div className={`flex items-center justify-between gap-3 border-b ${LINE} px-4 py-3`}>
          <div className="flex items-center gap-2">
            <Mark size={20} />
            <span className={`font-bricolage text-[15px] font-bold ${T1}`}>Harvin</span>
          </div>
          <div className={`relative grid grid-cols-3 rounded-full border ${LINE} ${FILL} p-0.5`} role="tablist" aria-label="Ways to build a list">
            {/* sliding pill */}
            <span
              aria-hidden="true"
              className="absolute bottom-0.5 left-0.5 top-0.5 w-[calc((100%-4px)/3)] rounded-full bg-ember-600 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${pos.f * 100}%)` }}
            />
            {FLOWS.map((f, i) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={i === pos.f}
                onClick={() => i !== pos.f && go(i, 0)}
                className={[
                  'relative whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ember-400',
                  i === pos.f ? 'text-pure' : `${T3} hover:text-[rgb(var(--ink)/0.8)]`,
                ].join(' ')}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* stepper */}
        <div className={`flex items-center gap-1.5 overflow-hidden border-b ${LINE} px-4 py-2.5`} aria-label={`${flow.label} steps`}>
          {flow.steps.map((s, i) => {
            const active = i === pos.s;
            const done = i < pos.s;
            return (
              <div key={`${pos.f}-${s.label}`} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && (
                  <span aria-hidden="true" className="relative h-px w-3 flex-shrink-0 overflow-hidden bg-[rgb(var(--ink)/0.12)] sm:w-4">
                    {i <= pos.s && <span className="absolute inset-0 origin-left bg-ember-500" style={a('hwBar', 0, 0.4)} />}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => i !== pos.s && go(pos.f, i)}
                  aria-current={active ? 'step' : undefined}
                  className="flex min-w-0 items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ember-400"
                >
                  <StepDot n={i + 1} active={active} done={done} ms={s.ms} paused={paused} reduced={reduced} />
                  <span className={`whitespace-nowrap text-[11px] font-medium ${active ? T1 : `hidden ${T3} hover:text-[rgb(var(--ink)/0.75)] md:inline`}`}>
                    {s.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* stage — fixed 600×372 canvas scaled to the column */}
        <div className="p-3">
          <div ref={stageBoxRef} className="relative w-full overflow-hidden rounded-[12px]" style={{ height: STAGE_H * scale }}>
            <div
              key={`${pos.f}-${pos.s}`}
              className={`hw-stage absolute left-0 top-0 origin-top-left overflow-hidden rounded-[12px] border ${LINE} bg-[var(--stage)]`}
              style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
              aria-hidden="true"
            >
              <div className="absolute inset-0" style={a('hwSceneIn', 0, 0.5)}>
                {step.render()}
              </div>
            </div>
          </div>
        </div>

        {/* caption */}
        <div className={`flex items-end justify-between gap-4 border-t ${LINE} px-4 py-3`}>
          <div key={`${pos.f}-${pos.s}`} className="min-w-0" style={a('hwIn', 0.05)} aria-live="polite">
            <p className={`text-[13px] font-semibold ${T1}`}>
              <span className={`mr-2 font-mono text-[11px] ${EMBER_T}`}>
                {'ABC'[pos.f]}
                {pos.s + 1}
              </span>
              {step.title}
            </p>
            <p className={`mt-0.5 text-[12px] ${T3}`}>{step.desc}</p>
          </div>
          <span className={`hidden flex-shrink-0 text-[10px] ${T4} sm:block`}>Illustrative data</span>
        </div>
      </div>
    </div>
  );
}

/* ── Hero ──────────────────────────────────────────────────────────────── */

const WAYS = [
  { title: 'Build from scratch', desc: 'Describe the companies you want. Harvin finds and scores them.', Icon: Search },
  { title: 'Upload a list', desc: 'Harvin fills the gaps, ranks every account and finds the leads.', Icon: Upload },
  { title: 'Find look-alikes', desc: 'Paste a company’s website. Harvin finds companies like it.', Icon: Sparkles },
];

export default function Hero() {
  const { openModal } = useModal();
  const [email, setEmail] = useState('');
  const [flow, setFlow] = useState(0);
  const [flowReq, setFlowReq] = useState({ f: 0, n: 0 });

  return (
    <section className="hw-root relative isolate overflow-hidden bg-sand-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <style>{styles}</style>

      {/* Plain, soft light — a white bloom behind the console, warm sand at the
          edges, and a fade into the page colour at the foot. No pattern. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0
                   bg-[radial-gradient(55%_60%_at_72%_38%,#FFFFFF_0%,rgba(255,255,255,0)_70%),radial-gradient(45%_50%_at_8%_0%,rgba(238,232,219,0.9)_0%,rgba(238,232,219,0)_70%)]
                   dark:bg-[radial-gradient(55%_60%_at_72%_38%,rgba(255,255,255,0.06)_0%,transparent_70%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-sand-100 dark:to-slate-950" />

      <div className="relative z-10 mx-auto max-w-[1240px] px-6 lg:max-w-[1340px]">
        <div className="grid items-center gap-14 pb-10 pt-36 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12 lg:pt-40 xl:gap-16">
          {/* ── Copy ─────────────────────────────────────────────────── */}
          <div className="flex w-full max-w-[580px] flex-col items-start">
            <p
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-600
                         dark:border-white/[0.10] dark:bg-white/[0.04] dark:text-white/65"
              style={{ animation: `hwFadeUp 0.7s ${EASE} both` }}
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-ember-500/60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-ember-500" />
              </span>
              B2B company discovery &amp; research
            </p>

            <h1 className={`mt-6 ${DISPLAY} text-slate-900 dark:text-white`} style={{ animation: `hwFadeUp 0.8s ${EASE} 0.06s both` }}>
              Find companies traditional database searches <span className="text-ember-500 dark:text-ember-400">miss.</span>
            </h1>

            <p className={`mt-5 max-w-[520px] ${SUBHEAD} text-slate-600 dark:text-white/65`} style={{ animation: `hwFadeUp 0.8s ${EASE} 0.12s both` }}>
              Tell Harvin what you sell, who buys and what makes a company relevant to your business. Harvin
              uses that context to discover and research companies, then finds the right decision-makers
              inside them.
            </p>

            <form
              onSubmit={(e) => { e.preventDefault(); openModal('early-access'); }}
              className="mt-8 flex w-full max-w-[480px] items-center gap-2 rounded-full border border-slate-200 bg-white p-1.5 pl-5
                         shadow-[0_8px_30px_rgba(28,27,25,0.08)] transition-shadow focus-within:border-slate-300 focus-within:shadow-[0_10px_34px_rgba(28,27,25,0.12)]
                         dark:border-transparent dark:shadow-[0_10px_40px_rgba(0,0,0,0.45)]"
              style={{ animation: `hwFadeUp 0.8s ${EASE} 0.2s both` }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your work email"
                aria-label="Your work email"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-slate-800 outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="group flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-ember-600 px-5 py-2.5 text-[14px] font-semibold text-pure
                           shadow-[0_4px_14px_rgb(var(--ember-700)/0.35)] transition-all duration-150 hover:bg-ember-700 hover:shadow-[0_4px_14px_rgb(var(--ember-700)/0.45)]"
              >
                Get demo
                <ArrowRight size={14} strokeWidth={2.4} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </form>

            {/* Two ways in — each card plays its flow in the console. */}
            <div className="mt-10 w-full max-w-[600px]" style={{ animation: `hwFadeUp 0.8s ${EASE} 0.28s both` }}>
              <p className="mb-3 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-white/40">Three ways to build a list</p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {WAYS.map(({ title, desc, Icon }, i) => {
                  const on = flow === i;
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setFlowReq((r) => ({ f: i, n: r.n + 1 }))}
                      aria-pressed={on}
                      className={[
                        'group relative overflow-hidden rounded-card border p-3.5 text-left transition-all duration-300',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500',
                        on
                          ? 'border-slate-900/80 bg-white shadow-[0_8px_30px_rgba(28,27,25,0.10)] dark:border-white/40 dark:bg-white/[0.06] dark:shadow-none'
                          : 'border-slate-200 bg-white/50 hover:border-slate-300 hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:bg-white/[0.04]',
                      ].join(' ')}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={[
                            'grid h-7 w-7 place-items-center rounded-lg transition-colors duration-300',
                            on ? 'bg-ember-600 text-pure' : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-white/55',
                          ].join(' ')}
                        >
                          <Icon size={14} aria-hidden="true" />
                        </span>
                        <span className="font-display text-[17px] font-medium text-slate-900 dark:text-white">{title}</span>
                      </span>
                      <span className="mt-2 block text-[12.5px] leading-[1.5] text-slate-500 dark:text-white/50">{desc}</span>
                      {/* active underline */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-ember-500 transition-transform duration-500 ${on ? 'scale-x-100' : 'scale-x-0'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Product walkthrough ──────────────────────────────────── */}
          <div className="w-full" style={{ animation: `hwFadeUp 0.9s ${EASE} 0.2s both` }}>
            <WorkflowConsole flowReq={flowReq} onFlow={setFlow} />
          </div>
        </div>

        <div className="pb-10 pt-6">
          <TrustedStrip adaptive />
        </div>
      </div>
    </section>
  );
}
