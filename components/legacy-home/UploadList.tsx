'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FileSpreadsheet, Loader2, Sparkles, TriangleAlert, Upload, UserRound } from 'lucide-react';
import { portalUrl } from '@/lib/portal';
import { Accent, Eyebrow, Heading, Lead, Section } from './ui';
import { CompanyLogo, DemoCursor, stageVars } from './data-building/shared';

/**
 * "Already have a list?" — the on-ramp for teams who don't start from scratch.
 *
 * Left: copy, the five things Harvin does to the list (they light up as the
 * demo reaches them) and the CTA.
 * Right: a cursor-driven product demo on a fixed 480×456 stage that scales to
 * the column. The cursor drags accounts.xlsx into a drop zone; the messy rows
 * land ("ETSY INC.", "ebay inc" …, with empty cells); the cursor clicks
 * "Enrich list" and a stepper runs Clean → Research → Fit → People → Discover,
 * each pass sweeping the rows (names clean up and get logos, revenue / fit /
 * decision-makers fill in, two new companies slide in). The footer counts up
 * what came back. Headline numbers are illustrative for a 500-company upload;
 * company facts are public, fit scores are not real data.
 */

const PORTAL = portalUrl();

const OUTCOMES = [
  { value: '500', unit: 'records cleaned', short: 'cleaned', name: 'Clean your data', desc: 'Fix company names, contact names and inconsistent records.' },
  { value: '1,240', unit: 'research fields filled', short: 'fields', name: 'Fill missing research', desc: 'Add the company information your targeting depends on.' },
  { value: '186', unit: 'companies that fit', short: 'fit', name: 'Check company fit', desc: 'See which companies actually match what you are looking for.' },
  { value: '143', unit: 'decision-makers found', short: 'people', name: 'Find missing decision-makers', desc: 'See who your team should be reaching inside each company.' },
  { value: '+38', unit: 'new companies beyond your list', short: 'new', name: 'Discover more companies', desc: 'Find relevant companies beyond the list you started with.' },
];
const PHASES = ['Clean', 'Research', 'Fit', 'People', 'Discover'];

type Row = { messy?: string; name: string; revenue: string; fit: number; dm: string; isNew?: boolean };
const ROWS: Row[] = [
  { messy: 'ETSY INC.', name: 'Etsy', revenue: '$2.7B', fit: 92, dm: 'Head of Payments' },
  { messy: 'ebay inc', name: 'eBay', revenue: '$10.1B', fit: 90, dm: 'VP Finance' },
  { messy: 'HUBSPOT, INC', name: 'HubSpot', revenue: '$2.2B', fit: 72, dm: 'CFO' },
  { messy: 'mailchimp (intuit)', name: 'Mailchimp', revenue: 'Part of Intuit', fit: 64, dm: 'Head of Finance' },
  { name: 'DoorDash', revenue: '$8.6B', fit: 86, dm: 'VP Finance', isNew: true },
  { name: 'Instacart', revenue: '$3.0B', fit: 81, dm: 'Head of Payments', isNew: true },
];
const LISTED = ROWS.filter((r) => !r.isNew).length;

/* ── Timeline (ms) ─────────────────────────────────────────────────────── */
const DUR = 17200;
const T_DROP = 1500; // file released on the drop zone
const T_UPLOADED = 2500;
const T_TABLE = 2750;
const T_ENRICH = 3900; // cursor clicks "Enrich list"
const T_PHASE = 4200;
const PHASE_MS = 1900;
const ROW_STEP = 260;
const phaseAt = (k: number) => T_PHASE + k * PHASE_MS;
const rowAt = (k: number, i: number) => phaseAt(k) + 250 + i * ROW_STEP;
const T_END = phaseAt(PHASES.length);
const FADE_MS = 600;

/* ── Stage geometry ────────────────────────────────────────────────────── */
const W = 480;
const H = 456;
const HEAD_H = 54;
const CHIPS_H = 40;
const TH_Y = HEAD_H + CHIPS_H;
const TH_H = 30;
const ROW_H = 42;
const rowY = (i: number) => TH_Y + TH_H + i * ROW_H;
const FOOT_Y = rowY(ROWS.length);
const COL = { name: 16, revenue: 178, fit: 282, dm: 336 };
const DROP = { x: 24, y: 70, w: 432, h: 300 };

const PATH: { at: number; x: number; y: number; move: number }[] = [
  { at: 0, x: 452, y: 446, move: 0 },
  { at: T_DROP, x: 240, y: 214, move: 1100 },
  { at: T_ENRICH, x: 418, y: 28, move: 700 },
  { at: T_ENRICH + 1300, x: 470, y: 250, move: 700 },
  { at: T_END + 500, x: 452, y: FOOT_Y + 22, move: 800 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const x = clamp(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

function cursorAt(t: number) {
  for (let i = 1; i < PATH.length; i++) {
    const a = PATH[i - 1];
    const b = PATH[i];
    const arrive = b.at - 60;
    if (t < arrive) {
      const m = easeInOut((t - (arrive - b.move)) / b.move);
      return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m };
    }
  }
  const last = PATH[PATH.length - 1];
  return { x: last.x, y: last.y };
}

const STYLES = stageVars('ul-stage');

export default function UploadList() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reduced) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      setT((p) => (p + dt >= DUR ? 0 : p + dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced]);

  const clock = reduced ? DUR - FADE_MS - 1 : Math.max(0, t);
  // Outcome order on the left matches the phases (Clean, Research, Fit, People, Discover).
  const phase = clock >= T_PHASE && clock < T_END ? Math.floor((clock - T_PHASE) / PHASE_MS) : -1;

  return (
    <Section>
      <style>{STYLES}</style>
      <div ref={ref} className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        {/* ── Left: copy + what Harvin does ───────────────────────────── */}
        <div className="min-w-0">
          <Eyebrow>Already have a list?</Eyebrow>
          <Heading>
            Start with the companies <Accent>you already know.</Accent>
          </Heading>
          <Lead>
            Upload the account list your team is working from today. Harvin can clean it, research the companies, check which ones fit, find
            missing decision-makers and help uncover relevant companies your current targeting hasn&rsquo;t surfaced.
          </Lead>

          <ul className="mt-6 flex flex-col short:mt-4">
            {OUTCOMES.map((o, i) => {
              const on = phase === i;
              const done = !reduced && clock >= phaseAt(i + 1) && clock < DUR - FADE_MS;
              return (
                <li
                  key={o.name}
                  className={`flex items-start gap-3 border-l-2 py-2 pl-4 transition-colors duration-300 ${
                    on ? 'border-slate-900 dark:border-white' : 'border-slate-200 dark:border-white/[0.08]'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-[15px] font-semibold transition-colors duration-300 ${
                        on || done ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {o.name}
                    </span>
                    <span className="block text-[13px] leading-[1.45] text-slate-500 dark:text-slate-400">{o.desc}</span>
                  </span>
                  <span
                    className={`mt-0.5 flex-shrink-0 text-[13px] font-semibold tabular-nums transition-opacity duration-300 ${
                      i === OUTCOMES.length - 1 ? 'text-ember-500 dark:text-ember-400' : 'text-slate-900 dark:text-white'
                    } ${done || reduced ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {o.value}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={PORTAL}
              className="group inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              Upload your list
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <span className="text-[13.5px] text-slate-500 dark:text-slate-400">Or start from scratch and let Harvin build the list for you.</span>
          </div>
        </div>

        {/* ── Right: the demo ─────────────────────────────────────────── */}
        <div className="min-w-0">
          <ScaledStage>
            <Demo clock={clock} reduced={reduced} />
          </ScaledStage>
          <p className="mt-3 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
            Illustrative numbers for a 500-company upload · revenue is public (latest fiscal year); fit scores are not real data
          </p>
        </div>
      </div>
    </Section>
  );
}

/** Lays the fixed W×H stage out at the column's width. */
function ScaledStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1.15, e.contentRect.width / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="ul-stage relative w-full" style={{ height: H * scale, overflowX: 'clip' }}>
      <div
        className="absolute left-1/2 top-0"
        style={{ width: W, height: H, transform: `translateX(-50%) scale(${scale})`, transformOrigin: 'top center' }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── The demo ──────────────────────────────────────────────────────────── */

function Demo({ clock, reduced }: { clock: number; reduced: boolean }) {
  const fade = Math.min(ease(clock / 400), 1 - ease((clock - (DUR - FADE_MS)) / FADE_MS));
  const uploaded = clock >= T_UPLOADED;
  const dropOut = ease((clock - T_UPLOADED) / 300);
  const enriching = clock >= T_ENRICH && clock < T_END;
  const done = clock >= T_END;
  const phase = clock >= T_PHASE && clock < T_END ? Math.floor((clock - T_PHASE) / PHASE_MS) : clock >= T_END ? PHASES.length : -1;
  const cursor = cursorAt(clock);
  const cursorO = reduced ? 0 : Math.min(ease(clock / 300), 1 - ease((clock - (DUR - FADE_MS - 200)) / 300));
  const clickAt = clock >= T_ENRICH ? T_ENRICH : T_DROP;
  const dragging = clock < T_DROP;

  return (
    <div
      className="absolute inset-0"
      style={{ opacity: fade }}
      role="img"
      aria-label="An uploaded account list with messy names and empty cells. Harvin cleans the names, fills revenue, scores fit, finds decision-makers and adds new companies beyond the list."
    >
      {/* Window */}
      <div
        className="absolute inset-x-0 top-0 overflow-hidden rounded-2xl border"
        style={{ height: H - 8, background: 'var(--panel)', borderColor: 'rgb(var(--ink)/0.1)', boxShadow: '0 24px 60px rgb(0 0 0 / calc(var(--sh) * 1.1))' }}
      >
        {/* Header */}
        <div className="flex items-center gap-2.5 border-b px-4" style={{ height: HEAD_H, borderColor: 'rgb(var(--ink)/0.08)' }}>
          <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg" style={{ background: 'rgb(var(--ink)/0.06)', color: 'rgb(var(--ink)/0.7)' }}>
            <FileSpreadsheet size={16} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold leading-tight text-[rgb(var(--ink))]">{uploaded ? 'accounts.xlsx' : 'Upload a list'}</span>
            <span className="block text-[11px] text-[rgb(var(--ink)/0.5)]">
              {done ? `500 companies · ${OUTCOMES[4].value} new` : uploaded ? '500 companies' : 'CSV or Excel'}
            </span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[12px] font-semibold"
            style={{
              background: done ? 'rgb(var(--ink)/0.07)' : 'rgb(var(--ink))',
              color: done ? 'rgb(var(--ink))' : 'var(--panel)',
              opacity: uploaded ? 1 : 0.35,
              transform: `scale(${clock >= T_ENRICH && clock < T_ENRICH + 160 ? 0.95 : 1})`,
              transition: 'background 250ms, color 250ms, transform 120ms, opacity 250ms',
            }}
          >
            {done ? <Check size={13} strokeWidth={3} /> : enriching ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            {done ? 'Ready to work' : enriching ? 'Enriching…' : 'Enrich list'}
          </span>
        </div>

        {/* Phase chips */}
        <div className="flex items-center gap-1.5 px-3" style={{ height: CHIPS_H, opacity: ease((clock - T_TABLE) / 300) }}>
          {PHASES.map((p, k) => {
            const on = phase === k;
            const ok = phase > k;
            return (
              <span
                key={p}
                className="flex flex-1 items-center justify-center gap-1 rounded-full border py-1 text-[11px] font-semibold"
                style={{
                  background: on ? 'rgb(var(--ink))' : ok ? 'rgb(var(--ink)/0.06)' : 'transparent',
                  color: on ? 'var(--panel)' : ok ? 'rgb(var(--ink))' : 'rgb(var(--ink)/0.45)',
                  borderColor: `rgb(var(--ink) / ${on ? 1 : 0.1})`,
                  transition: 'all 250ms',
                }}
              >
                {ok && <Check size={10} strokeWidth={3} />}
                {on && <Loader2 size={10} className="animate-spin" />}
                {p}
              </span>
            );
          })}
        </div>

        {/* Table */}
        <div style={{ opacity: ease((clock - T_TABLE) / 350) }}>
          <div
            className="absolute inset-x-0 border-y text-[10px] font-semibold uppercase tracking-[0.08em] text-[rgb(var(--ink)/0.45)]"
            style={{ top: TH_Y, height: TH_H, background: 'var(--panel2)', borderColor: 'rgb(var(--ink)/0.08)' }}
          >
            {[
              ['Company', COL.name],
              ['Revenue', COL.revenue],
              ['Fit', COL.fit],
              ['Decision-maker', COL.dm],
            ].map(([label, x]) => (
              <span key={label as string} className="absolute top-1/2 -translate-y-1/2" style={{ left: x as number }}>
                {label}
              </span>
            ))}
          </div>
          {ROWS.map((r, i) => (
            <TableRow key={r.name} r={r} i={i} clock={clock} />
          ))}
          {/* Scan line for the current pass */}
          {phase >= 0 && phase < PHASES.length && (
            <span
              className="pointer-events-none absolute inset-x-0 h-[2px]"
              style={{
                top: rowY(0) + ((clock - phaseAt(phase) - 250) / ROW_STEP) * ROW_H,
                opacity: clamp((clock - phaseAt(phase) - 150) / 150) * (1 - clamp((clock - phaseAt(phase) - 250 - ROWS.length * ROW_STEP) / 200)),
                background: 'linear-gradient(90deg, transparent, rgb(var(--ember-500) / 0.7), transparent)',
              }}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Footer stats */}
        <div className="absolute inset-x-0 grid grid-cols-5 border-t" style={{ top: FOOT_Y, bottom: 0, borderColor: 'rgb(var(--ink)/0.08)' }}>
          {OUTCOMES.map((o, k) => {
            const e = ease((clock - phaseAt(k + 1) + 150) / 350);
            const last = k === OUTCOMES.length - 1;
            const hover = last && clock >= T_END + 500;
            return (
              <div
                key={o.name}
                className="flex flex-col items-center justify-center"
                style={{ borderLeft: k ? '1px solid rgb(var(--ink)/0.06)' : 'none', background: hover ? 'rgb(var(--ember-500) / 0.07)' : 'transparent', transition: 'background 250ms' }}
              >
                <span
                  className="text-[17px] font-semibold leading-none tabular-nums"
                  style={{ color: last ? 'rgb(var(--ember-500))' : 'rgb(var(--ink))', opacity: 0.15 + 0.85 * e, transform: `translateY(${(1 - e) * 4}px)` }}
                >
                  {e > 0.01 ? o.value : '—'}
                </span>
                <span className="mt-1 text-[10px] text-[rgb(var(--ink)/0.5)]">{o.short}</span>
              </div>
            );
          })}
        </div>

        {/* Drop zone (before upload) */}
        {dropOut < 1 && (
          <div
            className="absolute flex flex-col items-center justify-center rounded-xl border-2 border-dashed"
            style={{
              left: DROP.x,
              top: DROP.y,
              width: DROP.w,
              height: DROP.h,
              borderColor: `rgb(var(--ink) / ${clock > T_DROP - 500 && clock < T_DROP + 200 ? 0.45 : 0.18})`,
              background: 'var(--panel)',
              opacity: 1 - dropOut,
              transition: 'border-color 200ms',
            }}
          >
            {clock < T_DROP ? (
              <>
                <span className="grid h-11 w-11 place-items-center rounded-full" style={{ background: 'rgb(var(--ink)/0.06)', color: 'rgb(var(--ink)/0.6)' }}>
                  <Upload size={18} />
                </span>
                <p className="mt-3 text-[13.5px] font-semibold text-[rgb(var(--ink))]">Drop your account list</p>
                <p className="mt-0.5 text-[11.5px] text-[rgb(var(--ink)/0.5)]">CSV or Excel · any columns</p>
              </>
            ) : (
              <div className="w-[260px]">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[rgb(var(--ink))]">
                  <FileSpreadsheet size={15} />
                  accounts.xlsx
                  <span className="ml-auto text-[11.5px] font-medium tabular-nums text-[rgb(var(--ink)/0.5)]">
                    {Math.round(500 * ease((clock - T_DROP) / (T_UPLOADED - T_DROP)))} rows
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: 'rgb(var(--ink)/0.08)' }}>
                  <div className="h-full rounded-full" style={{ width: `${ease((clock - T_DROP) / (T_UPLOADED - T_DROP)) * 100}%`, background: 'rgb(var(--ink))' }} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* File chip carried by the cursor */}
      {dragging && !reduced && (
        <span
          className="absolute flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold"
          style={{
            left: cursor.x + 10,
            top: cursor.y + 14,
            background: 'var(--panel)',
            color: 'rgb(var(--ink))',
            borderColor: 'rgb(var(--ink)/0.15)',
            boxShadow: '0 12px 28px rgb(0 0 0 / calc(var(--sh) * 1.3))',
            transform: 'rotate(-3deg)',
            zIndex: 29,
          }}
        >
          <FileSpreadsheet size={13} />
          accounts.xlsx
        </span>
      )}

      {/* Cursor */}
      {cursorO > 0 && (
        <span style={{ opacity: cursorO }}>
          <DemoCursor x={cursor.x} y={cursor.y} clickAt={clickAt} t={clock} />
        </span>
      )}
    </div>
  );
}

function TableRow({ r, i, clock }: { r: Row; i: number; clock: number }) {
  const y = rowY(i);
  const listedIn = ease((clock - T_TABLE - i * 90) / 300);
  const newIn = r.isNew ? ease((clock - rowAt(4, i - LISTED)) / 400) : 1;
  const visible = r.isNew ? newIn : listedIn;
  if (visible <= 0) return null;

  // Each pass fills its column for this row; new rows arrive complete.
  const filled = (k: number) => r.isNew || clock >= rowAt(k, i);
  const cleaned = filled(0);
  const flash = (k: number) => (!r.isNew && clock >= rowAt(k, i) ? Math.max(0, 1 - (clock - rowAt(k, i)) / 600) : 0);

  return (
    <div
      className="absolute inset-x-0 border-b"
      style={{
        top: y,
        height: ROW_H,
        opacity: visible,
        transform: `translateY(${(1 - visible) * (r.isNew ? 14 : 6)}px)`,
        borderColor: 'rgb(var(--ink)/0.06)',
        background: r.isNew ? 'rgb(var(--ember-500) / 0.05)' : 'transparent',
      }}
    >
      {/* Company */}
      <span className="absolute flex items-center gap-2" style={{ left: COL.name, top: 0, height: ROW_H, width: COL.revenue - COL.name - 8 }}>
        {cleaned ? (
          <CompanyLogo name={r.name} className="rounded-md" style={{ width: 22, height: 22 }} />
        ) : (
          <span className="grid h-[22px] w-[22px] flex-shrink-0 place-items-center rounded-md" style={{ background: 'rgb(var(--ink)/0.06)' }}>
            <TriangleAlert size={11} className="text-[rgb(var(--ink)/0.45)]" />
          </span>
        )}
        <span
          className={`min-w-0 truncate text-[12.5px] ${cleaned ? 'font-semibold' : 'font-mono text-[11.5px]'}`}
          style={{ color: cleaned ? 'rgb(var(--ink))' : 'rgb(var(--ink)/0.55)', textShadow: flash(0) ? `0 0 ${8 * flash(0)}px rgb(var(--ember-500) / 0.6)` : 'none' }}
        >
          {cleaned ? r.name : r.messy}
        </span>
        {r.isNew && <span className="flex-shrink-0 rounded-full bg-slate-950 dark:bg-white px-1.5 py-px text-[9.5px] font-bold text-pure dark:text-slate-950">New</span>}
      </span>
      {/* Revenue */}
      <Fill x={COL.revenue} w={COL.fit - COL.revenue - 8} on={filled(1)} glow={flash(1)}>
        <span className="text-[12px] font-medium tabular-nums text-[rgb(var(--ink))]">{r.revenue}</span>
      </Fill>
      {/* Fit */}
      <Fill x={COL.fit} w={COL.dm - COL.fit - 8} on={filled(2)} glow={flash(2)}>
        <span
          className="rounded-md px-1.5 py-0.5 text-[11.5px] font-bold tabular-nums"
          style={{ background: r.fit >= 80 ? 'rgb(var(--ink))' : 'rgb(var(--ink)/0.08)', color: r.fit >= 80 ? 'var(--panel)' : 'rgb(var(--ink))' }}
        >
          {r.fit}
        </span>
      </Fill>
      {/* Decision-maker */}
      <Fill x={COL.dm} w={W - COL.dm - 12} on={filled(3)} glow={flash(3)}>
        <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[rgb(var(--ink))]">
          <UserRound size={12} className="flex-shrink-0 text-[rgb(var(--ink)/0.55)]" />
          <span className="truncate">{r.dm}</span>
        </span>
      </Fill>
    </div>
  );
}

function Fill({ x, w, on, glow, children }: { x: number; w: number; on: boolean; glow: number; children: React.ReactNode }) {
  return (
    <span className="absolute flex items-center" style={{ left: x - 4, top: 0, height: ROW_H, width: w }}>
      <span
        className="flex h-7 w-full items-center rounded-md px-1"
        style={{ boxShadow: glow > 0 ? `0 0 0 ${3 * glow}px rgb(var(--ember-500) / ${0.22 * glow})` : 'none', background: glow > 0 ? `rgb(var(--ember-500) / ${0.06 * glow})` : 'transparent' }}
      >
        {on ? children : <span className="h-2 w-12 rounded-full" style={{ background: 'rgb(var(--ink)/0.07)' }} />}
      </span>
    </span>
  );
}
