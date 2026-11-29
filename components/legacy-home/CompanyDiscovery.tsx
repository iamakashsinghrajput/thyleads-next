'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChartColumn, Cpu, Globe, Search, Sparkles, Target, Users, Wallet, X } from 'lucide-react';
import { CompanyLogo } from './data-building/shared';
import { HEADING, SUBHEAD } from './ui';

/**
 * "Company discovery" — follows CompanyProfile: once Harvin has your profile,
 * this is what it finds with it.
 *
 * Left: a face-off film. A traditional search filters on Industry = Fintech
 * and returns payments companies — sellers, not buyers. Then Harvin searches
 * with the Company Profile and discovers accounts row by row, researching
 * every column (listed as, why it fits, markets, Company Fit). The tally at
 * the bottom keeps score.
 *
 * Right: the pitch and the six dimensions Harvin searches by; each lights up
 * as a match it produced is found. One frame clock, plays only while in view,
 * reduced motion shows the finished frame. Real logos; illustrative example.
 */

type Dim = 'model' | 'useCase' | 'customer' | 'tech' | 'geo' | 'traits';

const DIMENSIONS: { key: Dim; name: string; desc: string; Icon: typeof Target }[] = [
  { key: 'model', name: 'Business model', desc: 'How the company makes money.', Icon: Wallet },
  { key: 'useCase', name: 'Use case', desc: 'Why the company may need what you sell.', Icon: Target },
  { key: 'customer', name: 'Customer type', desc: 'Who they sell to or serve.', Icon: Users },
  { key: 'tech', name: 'Technology', desc: 'The tools and systems they use.', Icon: Cpu },
  { key: 'geo', name: 'Geography', desc: 'Where they operate, not just where they are headquartered.', Icon: Globe },
  { key: 'traits', name: 'Company characteristics', desc: 'Stores, locations, users, funding, revenue or other important criteria.', Icon: ChartColumn },
];

/* Traditional search: what an industry filter returns. */
const FILTERS = ['Industry = Fintech', 'Keyword: payments'];
const TRAD_ROWS = [
  { name: 'PayPal', verdict: 'Sells payments too' },
  { name: 'Stripe', verdict: 'Sells payments too' },
  { name: 'Coinbase', verdict: 'Crypto exchange' },
];

/* Harvin search: accounts discovered from the Company Profile. */
const FOUND: { name: string; listedAs: string; why: string; dim: Dim; markets: string; fit: number }[] = [
  { name: 'Etsy', listedAs: 'Retail', why: 'Marketplace that pays sellers', dim: 'model', markets: 'Global', fit: 92 },
  { name: 'eBay', listedAs: 'Internet', why: 'Sells across 190 markets', dim: 'geo', markets: '190 markets', fit: 90 },
  { name: 'DoorDash', listedAs: 'Food delivery', why: 'Pays couriers and merchants', dim: 'useCase', markets: '30+ countries', fit: 86 },
  { name: 'Netflix', listedAs: 'Entertainment', why: 'Bills subscribers worldwide', dim: 'customer', markets: '190+ countries', fit: 81 },
];

/* Timeline (ms) */
const DUR = 12000;
const T_FILTER = 450;
const T_FILTER_STEP = 380;
const T_TRAD = 1350;
const T_TRAD_STEP = 330;
const T_VERDICT = 2500;
const T_TRAD_SCORE = 3150;
const T_HARVIN = 3700;
const T_SCAN = 4000;
const T_ROW = 4400;
const T_ROW_STEP = 820;
const CELL = { listed: 160, why: 360, markets: 520, fit: 640 };
const FIT_MS = 600;
const T_HARVIN_SCORE = T_ROW + FOUND.length * T_ROW_STEP + 300;
const EXIT_MS = 450;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

export default function CompanyDiscovery() {
  const ref = useRef<HTMLElement>(null);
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

  const clock = reduced ? DUR - EXIT_MS - 1 : t;
  const fade = reduced ? 1 : ease(clock / 350) * (1 - ease((clock - (DUR - EXIT_MS)) / EXIT_MS));

  // Dimension lit on the right: the one behind the row being researched now.
  const rowIdx = Math.floor((clock - T_ROW) / T_ROW_STEP);
  const litDim: Dim | null =
    !reduced && clock >= T_ROW && rowIdx < FOUND.length && clock < DUR - EXIT_MS ? FOUND[Math.max(0, rowIdx)].dim : null;
  const foundDims = new Set(FOUND.filter((_, i) => clock >= T_ROW + i * T_ROW_STEP + CELL.why).map((r) => r.dim));

  return (
    <section
      ref={ref}
      className="border-t border-slate-200 bg-sand-100 px-4 py-16 dark:border-white/[0.06] dark:bg-[#040404] sm:px-6 lg:px-8 lg:py-14 short:py-7"
    >
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1.12fr_1fr] lg:gap-14">
        {/* ── Left: the face-off ───────────────────────────────────────── */}
        <div className="order-2 lg:order-1">
          <FaceOff clock={clock} fade={fade} />
          <p className="mt-3 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
            Illustrative example · logos belong to their owners; scores are not real data
          </p>
        </div>

        {/* ── Right: pitch + the six dimensions ───────────────────────── */}
        <div className="order-1 lg:order-2">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-500">Company discovery</p>
          <h2 className={`mt-3 ${HEADING} text-slate-900 dark:text-white`}>
            Discover companies that traditional databases can&rsquo;t find.
          </h2>
          <p className={`mt-4 ${SUBHEAD} text-slate-600 dark:text-slate-400`}>
            Harvin uses your Company Profile to look beyond industry, employee count and revenue. It
            searches for the things your best customers actually have in common — how they operate,
            what they sell, who they serve, the tools they use and the problems they may have.
          </p>

          <h3 className="mt-8 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-500 short:mt-5 dark:text-slate-400">
            Search by what matters to your business
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {DIMENSIONS.map(({ key, name, desc, Icon }) => {
              const lit = litDim === key;
              const used = foundDims.has(key);
              return (
                <li
                  key={key}
                  className={`flex h-full items-start gap-3 rounded-xl border px-3.5 py-2.5 short:py-2 transition-colors duration-300 ${
                    lit
                      ? 'border-slate-900/70 bg-white dark:border-white/40 dark:bg-white/[0.05]'
                      : 'border-slate-200/80 bg-sand-50/60 dark:border-white/[0.07] dark:bg-white/[0.015]'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg transition-colors duration-300 ${
                      lit
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : used
                          ? 'bg-white text-slate-900 ring-1 ring-slate-300 dark:bg-white/[0.06] dark:text-white dark:ring-white/20'
                          : 'bg-white text-slate-500 ring-1 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-400 dark:ring-white/10'
                    }`}
                  >
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14.5px] font-semibold text-slate-900 dark:text-white">{name}</span>
                    <span className="mt-0.5 block text-[13px] leading-[1.45] text-slate-500 dark:text-slate-400">{desc}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="mt-7 text-[18px] font-semibold leading-[1.35] tracking-[-0.015em] text-slate-900 short:mt-4 dark:text-white">
            That helps surface relevant companies{' '}
            <span className="text-ember-500 dark:text-ember-400">your usual searches may not.</span>
          </p>
          <Link
            href="/data-building#discovery"
            className="group mt-3 inline-flex items-center gap-2 text-[14.5px] font-semibold text-slate-900 underline decoration-slate-300 underline-offset-[6px] transition-colors hover:text-ember-600 hover:decoration-ember-500 dark:text-white dark:decoration-white/25 dark:hover:text-ember-400"
          >
            Explore Company Discovery
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── The face-off card ─────────────────────────────────────────────────── */

const ROW_COLS = 'grid grid-cols-[1.2fr_1.6fr_auto] items-center gap-3 sm:grid-cols-[1.05fr_0.85fr_1.75fr_0.95fr_auto]';

function FaceOff({ clock, fade }: { clock: number; fade: number }) {
  const tradOn = ease((clock - 150) / 350);
  const harvinOn = ease((clock - T_HARVIN) / 400);
  const tradScore = clock >= T_TRAD_SCORE;
  const harvinCount = FOUND.filter((r, i) => clock >= T_ROW + i * T_ROW_STEP + CELL.fit + FIT_MS).length;
  const scanning = clock >= T_SCAN && clock < T_HARVIN_SCORE;

  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.10)]
                 dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
      role="img"
      aria-label="A traditional search on Industry = Fintech returns payments companies that are not buyers. Harvin searches with the Company Profile and finds Etsy, eBay, DoorDash and Netflix, each with why it fits and its Company Fit."
    >
      <div style={{ opacity: fade }}>
        {/* Ask */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-white/[0.06] sm:px-5">
          <Search size={15} className="flex-shrink-0 text-slate-400" />
          <p className="min-w-0 flex-1 truncate text-[14px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-white">
            Who needs cross-border payment infrastructure?
          </p>
        </div>

        {/* ── Lane A: traditional search ── */}
        <div className="border-b border-slate-200/80 px-4 py-4 dark:border-white/[0.06] sm:px-5" style={{ opacity: 0.35 + 0.65 * tradOn }}>
          <LaneHead label="Traditional search" score={tradScore ? '0 likely buyers' : null} muted />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {FILTERS.map((f, i) => {
              const on = ease((clock - T_FILTER - i * T_FILTER_STEP) / 280);
              return (
                <span
                  key={f}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11.5px] text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-slate-300"
                  style={{ opacity: on, transform: `translateY(${(1 - on) * 6}px)` }}
                >
                  {f}
                </span>
              );
            })}
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {TRAD_ROWS.map((r, i) => {
              const on = ease((clock - T_TRAD - i * T_TRAD_STEP) / 300);
              const v = ease((clock - T_VERDICT - i * 140) / 300);
              return (
                <li
                  key={r.name}
                  className="flex items-center gap-2 rounded-lg border border-slate-200/80 px-2 py-1.5 dark:border-white/[0.07]"
                  style={{ opacity: on, transform: `translateY(${(1 - on) * 6}px)` }}
                >
                  <CompanyLogo name={r.name} className="h-6 w-6 rounded-md" style={{ filter: `grayscale(${v})`, opacity: 1 - 0.4 * v }} />
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-[12.5px] font-semibold transition-colors duration-300 ${
                        v > 0.5 ? 'text-slate-400 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-white/20' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {r.name}
                    </span>
                    <span className="flex items-center gap-1 truncate text-[10.5px] text-slate-500 dark:text-slate-400" style={{ opacity: v }}>
                      <X size={9} strokeWidth={3} className="flex-shrink-0" />
                      {r.verdict}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── Lane B: Harvin search ── */}
        <div className="px-4 pb-4 pt-4 sm:px-5" style={{ opacity: 0.35 + 0.65 * harvinOn }}>
          <LaneHead label="Harvin search" score={clock >= T_HARVIN_SCORE ? `${harvinCount} likely buyers` : null} />
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-0.5 text-[11.5px] font-semibold text-white dark:bg-white dark:text-slate-900">
              <Sparkles size={11} />
              Company Profile
            </span>
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
              {scanning ? 'Discovering accounts…' : clock >= T_HARVIN_SCORE ? 'Researched every column' : 'Ready'}
            </span>
          </div>

          {/* Table */}
          <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/[0.07]">
            {scanning && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-slate-900/[0.05] to-transparent dark:via-white/[0.06]"
                style={{ left: `${(((clock - T_SCAN) % 1400) / 1400) * 120 - 20}%` }}
              />
            )}
            <div className={`${ROW_COLS} border-b border-slate-200/80 bg-slate-50/80 px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-500`}>
              <span>Company</span>
              <span className="hidden sm:block">Listed as</span>
              <span>Why it fits</span>
              <span className="hidden sm:block">Markets</span>
              <span className="w-9 text-right">Fit</span>
            </div>
            <ul>
              {FOUND.map((r, i) => {
                const at = T_ROW + i * T_ROW_STEP;
                const row = ease((clock - at) / 320);
                const cell = (k: keyof typeof CELL) => clock >= at + CELL[k];
                const fit = Math.round(r.fit * ease((clock - at - CELL.fit) / FIT_MS));
                return (
                  <li
                    key={r.name}
                    className={`${ROW_COLS} border-b border-slate-100 px-3 py-2 last:border-b-0 dark:border-white/[0.04]`}
                    style={{ opacity: row, transform: `translateY(${(1 - row) * 8}px)` }}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <CompanyLogo name={r.name} className="h-6 w-6 rounded-md" />
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-slate-900 dark:text-white">{r.name}</span>
                        <span className="block truncate text-[10.5px] text-slate-400 sm:hidden">
                          <Cell ready={cell('listed')}>
                            <span className="line-through">{r.listedAs}</span>
                          </Cell>
                        </span>
                      </span>
                    </span>
                    <span className="hidden min-w-0 truncate text-[12px] text-slate-400 sm:block dark:text-slate-500">
                      <Cell ready={cell('listed')}>
                        <span className="line-through decoration-slate-300 dark:decoration-white/20">{r.listedAs}</span>
                      </Cell>
                    </span>
                    <span className="min-w-0 text-[12.5px] font-medium leading-[1.3] text-slate-800 dark:text-slate-200">
                      <Cell ready={cell('why')}>{r.why}</Cell>
                    </span>
                    <span className="hidden min-w-0 truncate text-[12px] text-slate-600 sm:block dark:text-slate-300">
                      <Cell ready={cell('markets')}>{r.markets}</Cell>
                    </span>
                    <FitPill value={fit} on={cell('fit')} />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-2 border-t border-slate-200/80 dark:border-white/[0.06]">
          <Score label="Traditional search" value={clock >= T_TRAD_SCORE ? 0 : null} />
          <Score label="Harvin" value={clock >= T_ROW ? harvinCount : null} strong />
        </div>
      </div>
    </div>
  );
}

function LaneHead({ label, score, muted = false }: { label: string; score: string | null; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${muted ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
        {label}
      </p>
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-opacity duration-300 ${
          muted
            ? 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'
            : 'bg-ember-50 text-ember-600 dark:bg-ember-500/15 dark:text-ember-300'
        } ${score ? 'opacity-100' : 'opacity-0'}`}
      >
        {score ?? '—'}
      </span>
    </div>
  );
}

/** A table cell: a shimmer bar while it's being researched, then the value. */
function Cell({ ready, children }: { ready: boolean; children: React.ReactNode }) {
  return ready ? (
    <span className="animate-[lh-cell-in_260ms_ease-out]">{children}</span>
  ) : (
    <span className="inline-block h-2 w-[70%] max-w-[90px] animate-pulse rounded-full bg-slate-100 align-middle dark:bg-white/[0.07]" />
  );
}

function FitPill({ value, on }: { value: number; on: boolean }) {
  return (
    <span
      className={`w-9 rounded-md py-0.5 text-center text-[12px] font-bold tabular-nums ${
        on ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 text-transparent dark:bg-white/[0.06]'
      }`}
    >
      {on ? value : '00'}
    </span>
  );
}

function Score({ label, value, strong = false }: { label: string; value: number | null; strong?: boolean }) {
  return (
    <div className={`px-4 py-3 sm:px-5 ${strong ? 'border-l border-slate-200/80 dark:border-white/[0.06]' : ''}`}>
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">{label}</p>
      <p className="mt-0.5 flex items-baseline gap-1.5">
        <span
          className={`text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${
            strong ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {value ?? '–'}
        </span>
        <span className="text-[12px] text-slate-500 dark:text-slate-400">likely buyers</span>
      </p>
    </div>
  );
}
