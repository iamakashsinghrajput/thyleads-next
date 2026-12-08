'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Database, FileText, Globe2, Landmark, Loader2, Newspaper, Sparkles } from 'lucide-react';
import { Accent, Eyebrow, Heading, Lead, Section, TextLink } from './ui';
import { CompanyLogo, stageVars } from './data-building/shared';

/**
 * "Research & Company Fit" — follows CompanyDiscovery: finding a company is the
 * first step, knowing whether it fits is the second.
 *
 * Left: copy and the three phases, which follow the film and can be clicked.
 * Right: one continuous film of Etsy's record (the top match in the discovery
 * section above), drawn on a fixed 480×564 stage that scales to the column:
 *   1 · The record     what a database holds; six fields that decide fit are empty
 *   2 · Research       public sources light up; beams carry facts into each
 *                      field, which fills with its value and source tag
 *   3 · Company Fit    the sources give way to a Fit gauge; beams run back
 *                      from the fields that matter and each one sweeps in its
 *                      segment of the score, ending in Strong fit
 * One frame clock; plays only while in view; reduced motion shows the final
 * frame. Real company, public facts; the score is illustrative.
 */

/* ── Content ───────────────────────────────────────────────────────────── */

const PHASES = [
  {
    title: 'Start from the record',
    body: 'A database knows the industry, size and HQ. The details your targeting depends on are missing.',
    at: 0,
  },
  {
    title: 'Research what matters',
    body: 'Harvin reads the company’s website, filings and other public sources, and fills in the details that matter to your business — with where each one came from.',
    at: 2000,
  },
  {
    title: 'See why it fits',
    body: 'Harvin brings that research together into Company Fit. You see the score and the reasons behind it.',
    at: 6300,
  },
];

const SOURCES = [
  { name: 'etsy.com', kind: 'Website', icon: Globe2 },
  { name: 'Investor site', kind: 'investors.etsy.com', icon: Landmark },
  { name: 'Annual report', kind: 'Form 10-K, 2023', icon: FileText },
  { name: 'Tech blog', kind: 'Code as Craft', icon: Newspaper },
];
const SRC_TAG = ['etsy.com', 'IR', '10-K', 'Blog'];

const FIELDS = [
  { k: 'Business model', v: 'Two-sided marketplace', src: 0 },
  { k: 'Pays sellers abroad', v: 'Yes · Etsy Payments', src: 0 },
  { k: 'Funding', v: 'Public · NASDAQ', src: 1 },
  { k: 'Revenue', v: '$2.7B (2023)', src: 2 },
  { k: 'Active buyers', v: '90M+', src: 2 },
  { k: 'Technologies', v: 'Google Cloud', src: 3 },
];

/** Company Fit: criteria from the Company Profile; `field` is what proves it. */
const CRITERIA = [
  { k: 'Marketplace model', pts: 30, field: 0 },
  { k: 'Pays sellers abroad', pts: 28, field: 1 },
  { k: '90M+ active buyers', pts: 20, field: 4 },
  { k: 'Public, reported revenue', pts: 14, field: 3 },
];
const FIT = CRITERIA.reduce((s, c) => s + c.pts, 0); // 92

/* ── Timeline (ms) ─────────────────────────────────────────────────────── */
const DUR = 14500;
const T_CARD = 0;
const T_SLOTS = 500;
const T_SOURCES = 1500;
const T_BEAM = 2300; // first field beam
const BEAM_STEP = 560;
const BEAM_DRAW = 380;
const TRAVEL = 520;
const T_SRC_OUT = 6000;
const T_GAUGE = 6350;
const T_CRIT = 6900;
const CRIT_STEP = 850;
const SWEEP = 420;
const T_VERDICT = T_CRIT + CRITERIA.length * CRIT_STEP + 250;
const EXIT_MS = 600;

const beamAt = (i: number) => T_BEAM + i * BEAM_STEP;
const fieldDone = (i: number) => beamAt(i) + 180 + TRAVEL;
const critAt = (k: number) => T_CRIT + k * CRIT_STEP;
const critLanded = (k: number) => critAt(k) + 160 + TRAVEL;

/* ── Stage geometry (stage units) ──────────────────────────────────────── */
const W = 480;
const H = 564;
const SRC = { x: 0, w: 156, h: 58, y0: 140, gap: 96 };
const REC = { x: 226, w: 254, y: 8, h: 548 };
const SLOT = { y0: 176, h: 46, gap: 8 };
const G = { cx: 104, cy: 140, r: 74 }; // gauge centre, stage coords

const srcAnchor = (j: number) => ({
  x: SRC.x + SRC.w,
  y: SRC.y0 + j * SRC.gap + SRC.h / 2,
});
const slotY = (i: number) => SLOT.y0 + i * (SLOT.h + SLOT.gap);
const slotAnchor = (i: number) => ({ x: REC.x, y: slotY(i) + SLOT.h / 2 });
const gaugeAnchor = { x: G.cx + G.r + 12, y: G.cy };

type P = { x: number; y: number };
type Curve = { a: P; c1: P; c2: P; b: P };
const curve = (a: P, b: P): Curve => {
  const mx = (a.x + b.x) / 2;
  return { a, c1: { x: mx, y: a.y }, c2: { x: mx, y: b.y }, b };
};
const bez = (c: Curve, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * c.a.x + 3 * u * u * t * c.c1.x + 3 * u * t * t * c.c2.x + t * t * t * c.b.x,
    y: u * u * u * c.a.y + 3 * u * u * t * c.c1.y + 3 * u * t * t * c.c2.y + t * t * t * c.b.y,
  };
};
const pathD = (c: Curve) => `M${c.a.x} ${c.a.y} C${c.c1.x} ${c.c1.y} ${c.c2.x} ${c.c2.y} ${c.b.x} ${c.b.y}`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const x = clamp(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const STYLES =
  stageVars('rf-stage') +
  `
  @keyframes rfShimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  .rf-shimmer { background: linear-gradient(90deg, rgb(var(--ink)/.06) 0%, rgb(var(--ink)/.18) 50%, rgb(var(--ink)/.06) 100%); background-size: 200% 100%; animation: rfShimmer 1.2s linear infinite; }
  @media (prefers-reduced-motion: reduce) { .rf-shimmer { animation: none; } }
`;

export default function ResearchFit() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.25,
    });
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

  const clock = reduced ? DUR - EXIT_MS - 1 : t;
  const phase = PHASES.reduce((acc, p, i) => (clock >= p.at ? i : acc), 0);
  const phaseEnd = phase < PHASES.length - 1 ? PHASES[phase + 1].at : DUR;

  return (
    <Section>
      <style>{STYLES}</style>
      <div ref={ref} className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        {/* ── Left: copy + phases ─────────────────────────────────────── */}
        <div className="min-w-0">
          <Eyebrow>Research &amp; Company Fit</Eyebrow>
          <Heading>
            Find out which companies <Accent>actually fit.</Accent>
          </Heading>
          <Lead>
            Finding a company is only the first step. Harvin researches the details that matter to your business, then shows how well each
            company matches what you are looking for.
          </Lead>

          <ol className="mt-7 border-t border-slate-200 short:mt-5 dark:border-white/[0.08]">
            {PHASES.map((p, i) => {
              const on = i === phase;
              return (
                <li key={p.title} className="relative border-b border-slate-200 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setT(p.at)}
                    aria-current={on ? 'step' : undefined}
                    className="group flex w-full items-start gap-4 py-3.5 text-left short:py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-white/40"
                  >
                    <span
                      className={`mt-[3px] font-mono text-[12px] font-semibold tabular-nums transition-colors ${on ? 'text-ember-500' : 'text-slate-400 dark:text-slate-500'}`}
                    >
                      0{i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[16px] font-semibold tracking-[-0.01em] transition-colors ${
                          on
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 group-hover:text-slate-800 dark:text-slate-400 dark:group-hover:text-slate-200'
                        }`}
                      >
                        {p.title}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows] duration-300 ease-out ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                      >
                        <span className="overflow-hidden">
                          <span className="block pt-1 text-[14px] leading-[1.55] text-slate-600 dark:text-slate-400">{p.body}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                  <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px">
                    <span
                      className="block h-full bg-slate-900/70 dark:bg-white/70"
                      style={{
                        width: `${on ? clamp((clock - p.at) / (phaseEnd - p.at)) * 100 : 0}%`,
                      }}
                    />
                  </span>
                </li>
              );
            })}
          </ol>

          <p className="mt-6 text-[15px] font-semibold text-slate-900 short:mt-4 dark:text-white">
            Harvin recommends. <span className="text-ember-500 dark:text-ember-400">Your team decides.</span>
          </p>
          <TextLink href="/data-building#research" className="mt-4">
            Explore Research &amp; Company Fit
          </TextLink>
        </div>

        {/* ── Right: the film ─────────────────────────────────────────── */}
        <div className="min-w-0">
          <ScaledStage>
            <Film clock={clock} />
          </ScaledStage>
          <p className="mt-3 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
            Illustrative example · public facts; logo belongs to its owner; score is not real data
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
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1.12, e.contentRect.width / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="rf-stage relative w-full" style={{ height: H * scale }}>
      <div
        className="absolute left-1/2 top-0"
        style={{
          width: W,
          height: H,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin: 'top center',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── The film ──────────────────────────────────────────────────────────── */

function Film({ clock }: { clock: number }) {
  const fadeAll = 1 - ease((clock - (DUR - EXIT_MS)) / EXIT_MS);
  const srcOut = 1 - ease((clock - T_SRC_OUT) / 400);
  const gaugeIn = ease((clock - T_GAUGE) / 450);
  const doneCount = FIELDS.filter((_, i) => clock >= fieldDone(i)).length;
  const scored = CRITERIA.reduce((s, c, k) => s + c.pts * ease((clock - critLanded(k)) / SWEEP), 0);
  const verdict = ease((clock - T_VERDICT) / 400);
  const status: Status =
    clock < T_BEAM ? 'db' : clock < fieldDone(FIELDS.length - 1) + 100 ? 'research' : clock < T_VERDICT ? 'scoring' : 'done';

  return (
    <div
      className="absolute inset-0"
      style={{ opacity: fadeAll }}
      role="img"
      aria-label={`Etsy's record: Harvin reads ${SOURCES.length} public sources, fills ${FIELDS.length} fields with their sources, then scores Company Fit ${FIT} out of 100, strong fit.`}
    >
      {/* Sources (phase 2) */}
      {SOURCES.map((s, j) => {
        const e = ease((clock - T_SOURCES - j * 160) / 380);
        const active = FIELDS.some((f, i) => f.src === j && clock >= beamAt(i) && clock < fieldDone(i));
        const used = FIELDS.some((f, i) => f.src === j && clock >= fieldDone(i));
        const Icon = s.icon;
        if (e <= 0 || srcOut <= 0) return null;
        return (
          <div
            key={s.name}
            className="absolute flex items-center gap-2.5 rounded-xl border px-2.5"
            style={{
              left: SRC.x,
              top: SRC.y0 + j * SRC.gap,
              width: SRC.w,
              height: SRC.h,
              opacity: e * srcOut,
              transform: `translateX(${(1 - e) * -14}px) scale(${active ? 1.04 : 1})`,
              background: 'var(--panel)',
              borderColor: `rgb(var(--ink) / ${active ? 0.4 : 0.1})`,
              boxShadow: active ? '0 10px 26px rgb(0 0 0 / calc(var(--sh) * 1.2))' : '0 4px 14px rgb(0 0 0 / calc(var(--sh) * 0.5))',
              transition: 'transform 300ms, border-color 300ms, box-shadow 300ms',
            }}
          >
            <span
              className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg"
              style={{
                background: active ? 'rgb(var(--ink))' : 'rgb(var(--ink) / 0.06)',
                color: active ? 'var(--panel)' : 'rgb(var(--ink) / 0.7)',
                transition: 'background 300ms, color 300ms',
              }}
            >
              <Icon size={15} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold text-[rgb(var(--ink))]">{s.name}</span>
              <span className="flex items-center gap-1 truncate text-[10.5px] text-[rgb(var(--ink)/0.5)]">
                {active ? (
                  <>
                    <Loader2 size={9} className="animate-spin" />
                    Reading
                  </>
                ) : used ? (
                  <>
                    <Check size={9} strokeWidth={3} />
                    Read
                  </>
                ) : (
                  s.kind
                )}
              </span>
            </span>
          </div>
        );
      })}

      {/* Fit gauge (phase 3) */}
      {gaugeIn > 0 && <Gauge clock={clock} scored={scored} appear={gaugeIn} verdict={verdict} />}

      {/* The record */}
      <RecordCard clock={clock} status={status} doneCount={doneCount} verdict={verdict} />

      {/* Beams + particles, above the cards so particles land visibly */}
      <svg
        className="pointer-events-none absolute inset-0 overflow-visible"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
      >
        {srcOut > 0 &&
          FIELDS.map((f, i) => {
            const c = curve(srcAnchor(f.src), slotAnchor(i));
            const draw = ease((clock - beamAt(i)) / BEAM_DRAW);
            const tp = (clock - beamAt(i) - 180) / TRAVEL;
            const lit = clock >= beamAt(i) && clock < fieldDone(i) + 400;
            if (draw <= 0) return null;
            return (
              <g key={f.k} style={{ opacity: srcOut }}>
                <path
                  d={pathD(c)}
                  fill="none"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - draw}
                  strokeWidth={lit ? 1.6 : 1}
                  style={{
                    stroke: `rgb(var(--ink) / ${lit ? 0.45 : 0.13})`,
                    transition: 'stroke 300ms',
                  }}
                />
                {tp > 0 && tp < 1 && <Particle p={bez(c, easeInOut(tp))} />}
              </g>
            );
          })}
        {CRITERIA.map((cr, k) => {
          const c = curve(gaugeAnchor, slotAnchor(cr.field));
          const draw = ease((clock - critAt(k)) / BEAM_DRAW);
          const tp = (clock - critAt(k) - 160) / TRAVEL;
          if (draw <= 0) return null;
          return (
            <g
              key={cr.k}
              style={{
                opacity: 1 - ease((clock - critLanded(k) - 900) / 500) * 0.6,
              }}
            >
              <path
                d={pathD(c)}
                fill="none"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={-(1 - draw)}
                strokeWidth={1.3}
                style={{ stroke: 'rgb(var(--ink) / 0.3)' }}
              />
              {tp > 0 && tp < 1 && <Particle p={bez(c, easeInOut(1 - tp))} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Particle({ p }: { p: P }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={8} className="fill-ember-500/20" />
      <circle cx={p.x} cy={p.y} r={3.4} className="fill-ember-500" />
    </g>
  );
}

type Status = 'db' | 'research' | 'scoring' | 'done';

function RecordCard({ clock, status, doneCount, verdict }: { clock: number; status: Status; doneCount: number; verdict: number }) {
  const e = ease((clock - T_CARD) / 450);
  const StatusIcon = status === 'db' ? Database : status === 'done' ? Check : Loader2;
  return (
    <div
      className="absolute overflow-hidden rounded-2xl border border-[rgb(var(--ink)/0.1)]"
      style={{
        left: REC.x,
        top: REC.y,
        width: REC.w,
        height: REC.h,
        background: 'var(--panel)',
        boxShadow: '0 24px 60px rgb(0 0 0 / calc(var(--sh) * 1.1))',
        opacity: e,
        transform: `translateY(${(1 - e) * 12}px)`,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-[rgb(var(--ink)/0.08)] px-3.5 py-3">
        <CompanyLogo name="Etsy" className="h-9 w-9 rounded-lg" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-tight text-[rgb(var(--ink))]">Etsy</span>
          <span className="block text-[11px] text-[rgb(var(--ink)/0.5)]">etsy.com</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--ink)/0.06)] px-2 py-0.5 text-[10.5px] font-semibold text-[rgb(var(--ink)/0.7)]">
          <StatusIcon size={10} strokeWidth={2.6} className={status === 'research' || status === 'scoring' ? 'animate-spin' : ''} />
          {status === 'db' ? 'Database record' : status === 'research' ? 'Researching' : status === 'scoring' ? 'Scoring fit' : 'Scored'}
        </span>
      </div>

      {/* What the database holds */}
      <div className="grid grid-cols-3 gap-1.5 px-3.5 pt-3">
        {[
          ['Industry', 'Internet'],
          ['Size', '2,000+'],
          ['HQ', 'Brooklyn'],
        ].map(([k, v], i) => {
          const s = ease((clock - 250 - i * 120) / 300);
          return (
            <div key={k} className="rounded-lg bg-[var(--panel2)] px-2 py-1.5 ring-1 ring-[rgb(var(--ink)/0.06)]" style={{ opacity: s }}>
              <p className="text-[9.5px] text-[rgb(var(--ink)/0.45)]">{k}</p>
              <p className="truncate text-[12px] font-semibold text-[rgb(var(--ink))]">{v}</p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between px-3.5 pb-2 pt-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--ink)/0.45)]">Decides fit</p>
        <p className="text-[10.5px] text-[rgb(var(--ink)/0.55)]">
          <span className="font-semibold tabular-nums text-[rgb(var(--ink))]">{doneCount}</span> / {FIELDS.length} known
        </p>
      </div>

      {/* Fields */}
      {FIELDS.map((f, i) => {
        const appear = ease((clock - T_SLOTS - i * 90) / 300);
        const working = clock >= beamAt(i) + 180 && clock < fieldDone(i);
        const done = clock >= fieldDone(i);
        const v = ease((clock - fieldDone(i)) / 320);
        const pulse = done ? Math.max(0, 1 - (clock - fieldDone(i)) / 650) : 0;
        const proving = CRITERIA.findIndex((c) => c.field === i);
        const provingLit = proving >= 0 && clock >= critAt(proving) && clock < critLanded(proving) + 250;
        const proven = proving >= 0 && clock >= critLanded(proving);
        return (
          <div
            key={f.k}
            className="absolute flex items-center gap-2 rounded-lg border px-2.5"
            style={{
              left: 12,
              right: 12,
              top: slotY(i) - REC.y,
              height: SLOT.h,
              opacity: appear,
              borderStyle: done ? 'solid' : 'dashed',
              borderColor: `rgb(var(--ink) / ${provingLit ? 0.6 : done ? 0.12 : 0.2})`,
              background: done ? 'var(--panel)' : 'transparent',
              boxShadow:
                pulse > 0
                  ? `0 0 0 ${5 * pulse}px rgb(var(--ember-500) / ${0.2 * pulse})`
                  : provingLit
                    ? '0 0 0 3px rgb(var(--ink) / 0.07)'
                    : 'none',
              transition: 'border-color 250ms',
            }}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[9.5px] leading-tight text-[rgb(var(--ink)/0.5)]">{f.k}</span>
              {done ? (
                <span
                  className="block truncate text-[12.5px] font-semibold text-[rgb(var(--ink))]"
                  style={{ opacity: v, filter: `blur(${(1 - v) * 3}px)` }}
                >
                  {f.v}
                </span>
              ) : working ? (
                <span className="rf-shimmer mt-1 block h-2 w-28 rounded-full" />
              ) : (
                <span className="block text-[11px] text-[rgb(var(--ink)/0.35)]">Not in record</span>
              )}
            </span>
            {proven ? (
              <span className="grid h-4 w-4 flex-shrink-0 place-items-center rounded-full bg-[rgb(var(--ink))] text-[var(--panel)]">
                <Check size={9} strokeWidth={3.5} />
              </span>
            ) : (
              <span
                className="flex-shrink-0 rounded-md px-1.5 py-px text-[9.5px] font-medium text-[rgb(var(--ink)/0.6)] ring-1 ring-[rgb(var(--ink)/0.12)]"
                style={{ opacity: v }}
              >
                {SRC_TAG[f.src]}
              </span>
            )}
          </div>
        );
      })}

      {/* Footer verdict */}
      <div
        className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-lg px-3 py-2"
        style={{
          background: 'rgb(var(--ink))',
          color: 'var(--panel)',
          opacity: verdict,
          transform: `translateY(${(1 - verdict) * 8}px)`,
        }}
      >
        <span className="flex items-center gap-1.5 text-[11.5px] font-semibold">
          <Sparkles size={12} />
          Company Fit {FIT} / 100
        </span>
        <span className="text-[11.5px] font-semibold">Strong fit</span>
      </div>
    </div>
  );
}

const SEG_SHADES = [1, 0.7, 0.48, 0.3];

function Gauge({ clock, scored, appear, verdict }: { clock: number; scored: number; appear: number; verdict: number }) {
  const size = 2 * G.r + 20;
  let start = 0;
  return (
    <div
      className="absolute"
      style={{
        left: 0,
        top: G.cy - G.r - 10,
        width: 208,
        opacity: appear,
        transform: `scale(${0.92 + 0.08 * appear})`,
        transformOrigin: `${G.cx}px ${G.r + 10}px`,
      }}
    >
      <div className="relative" style={{ width: 208, height: size }}>
        <svg width={208} height={size} viewBox={`0 0 208 ${size}`} className="absolute inset-0 overflow-visible" aria-hidden="true">
          <circle cx={G.cx} cy={G.r + 10} r={G.r} fill="none" strokeWidth={14} style={{ stroke: 'rgb(var(--ink) / 0.07)' }} />
          {CRITERIA.map((c, k) => {
            const p = ease((clock - critLanded(k)) / SWEEP);
            const seg = Math.max(0, c.pts - 1.2) * p;
            const off = start;
            start += c.pts;
            return (
              <circle
                key={c.k}
                cx={G.cx}
                cy={G.r + 10}
                r={G.r}
                fill="none"
                strokeWidth={14}
                pathLength={100}
                strokeDasharray={`${seg} 100`}
                strokeDashoffset={-off}
                transform={`rotate(-90 ${G.cx} ${G.r + 10})`}
                style={{ stroke: `rgb(var(--ink) / ${SEG_SHADES[k]})` }}
              />
            );
          })}
        </svg>
        <div
          className="absolute grid place-items-center text-center"
          style={{
            left: G.cx - 56,
            top: G.r + 10 - 34,
            width: 112,
            height: 68,
          }}
        >
          <div>
            <p className="text-[40px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[rgb(var(--ink))]">
              {Math.round(scored)}
            </p>
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[rgb(var(--ink)/0.5)]">Company Fit</p>
          </div>
        </div>
      </div>

      {/* Criteria legend */}
      <ul className="mt-4 space-y-2 pr-2">
        {CRITERIA.map((c, k) => {
          const p = ease((clock - critLanded(k)) / SWEEP);
          return (
            <li key={c.k} className="flex items-center gap-2 text-[11.5px]" style={{ opacity: 0.3 + 0.7 * p }}>
              <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: `rgb(var(--ink) / ${SEG_SHADES[k]})` }} />
              <span className="min-w-0 flex-1 truncate text-[rgb(var(--ink)/0.8)]">{c.k}</span>
              <span className="font-semibold tabular-nums text-[rgb(var(--ink))]">+{Math.round(c.pts * p)}</span>
            </li>
          );
        })}
      </ul>
      <p
        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ember-50 px-2.5 py-1 text-[11px] font-semibold text-ember-600 dark:bg-ember-500/15 dark:text-ember-300"
        style={{ opacity: verdict }}
      >
        <Check size={11} strokeWidth={3} />
        Strong fit · Harvin recommends
      </p>
    </div>
  );
}
