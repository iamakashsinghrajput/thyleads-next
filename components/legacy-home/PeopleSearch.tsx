'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDownWideNarrow, Briefcase, Check, Languages, Layers, Search, Sparkles, UserRound } from 'lucide-react';
import { Accent, Eyebrow, Heading, Lead, Section } from './ui';
import { CompanyLogo, stageVars } from './data-building/shared';

/**
 * "Decision-makers & contacts", part one: once Harvin knows which companies
 * fit, it finds the people most likely to buy. ContactDetails follows.
 *
 * Left: one film on a fixed 480×500 stage that scales to the column, set in
 * Etsy's finance team (roles only — no names; illustrative):
 *   1 · Keyword search   Title contains "Finance": 2,418 results, mostly too
 *                        junior; the real buyer is buried; the Chief Financial
 *                        Officer and the Treasury & FX Lead are missed because
 *                        their titles don't say "Finance".
 *   2 · Harvin           the same people morph into the org chart; a "Head
 *                        and above" line sweeps down and dims juniors; a focus
 *                        ring walks your priority order and matches the
 *                        Treasury & FX Lead as Head of Payments by meaning.
 *   3 · Shortlist        the three buyers lift into a ranked list.
 * Right: copy and the four ways Harvin judges a person, each lighting up while
 * the film uses it. One frame clock; plays while in view; reduced motion shows
 * the final frame.
 */

/* ── People (roles only) ───────────────────────────────────────────────── */

type Node = {
  id: string;
  title: string;
  sub: string;
  at: [number, number]; // org-chart centre (stage units)
  parent: string | null;
  level: number;
  hit?: { slot: number; verdict: string; buyer?: boolean }; // keyword-search result
  rank?: number; // priority match
};

const NODES: Node[] = [
  { id: 'cfo', title: 'Chief Financial Officer', sub: 'C-level · Finance', at: [240, 152], parent: null, level: 0, rank: 1 },
  {
    id: 'vpf',
    title: 'VP Finance',
    sub: 'VP · Finance',
    at: [92, 252],
    parent: 'cfo',
    level: 1,
    hit: { slot: 3, verdict: 'Buyer · row 38', buyer: true },
    rank: 2,
  },
  { id: 'tfx', title: 'Treasury & FX Lead', sub: 'Head · Treasury', at: [240, 252], parent: 'cfo', level: 1, rank: 3 },
  { id: 'ctl', title: 'Controller', sub: 'Head · Accounting', at: [388, 252], parent: 'cfo', level: 1 },
  {
    id: 'fm',
    title: 'Finance Manager',
    sub: 'Manager · Finance',
    at: [92, 352],
    parent: 'vpf',
    level: 2,
    hit: { slot: 0, verdict: 'Too junior' },
  },
  { id: 'pol', title: 'Payments Ops Lead', sub: 'Manager · Payments', at: [240, 352], parent: 'tfx', level: 2 },
  { id: 'am', title: 'Accounting Manager', sub: 'Manager · Accounting', at: [388, 352], parent: 'ctl', level: 2 },
  {
    id: 'fa',
    title: 'Finance Analyst',
    sub: 'Analyst · Finance',
    at: [92, 452],
    parent: 'fm',
    level: 3,
    hit: { slot: 1, verdict: 'Too junior' },
  },
  { id: 'aps', title: 'AP Specialist', sub: 'Specialist · Finance', at: [240, 452], parent: 'pol', level: 3 },
  {
    id: 'fas',
    title: 'Finance Associate',
    sub: 'Associate · Finance',
    at: [388, 452],
    parent: 'am',
    level: 3,
    hit: { slot: 2, verdict: 'Too junior' },
  },
];
const byId = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<string, Node>;
const RANKED = NODES.filter((n) => n.rank).sort((a, b) => a.rank! - b.rank!);
const TARGETS = ['CFO', 'VP Finance', 'Head of Payments'];
const KEYWORD_HITS = NODES.filter((n) => n.hit).length;

/** Keyword-search list slots (stage centres). */
const LIST: [number, number][] = [
  [120, 176],
  [360, 176],
  [120, 250],
  [360, 250],
];

const CRITERIA = [
  { name: 'Role priority', desc: 'CFO first. VP Finance next. Head of Payments after that.', Icon: ArrowDownWideNarrow },
  { name: 'Function', desc: 'Finance, Operations, IT, Security, Marketing or whatever matters to you.', Icon: Briefcase },
  { name: 'Seniority', desc: 'Avoid people who are too junior for the conversation.', Icon: Layers },
  { name: 'Title meaning', desc: 'Harvin understands that similar roles can have very different titles.', Icon: Languages },
];

/* ── Timeline (ms) ─────────────────────────────────────────────────────── */
const DUR = 16500;
const T_TYPE = 300;
const QUERY = 'Finance';
const T_COUNT = 800;
const T_HITS = 1000;
const T_VERDICT = 2000;
const T_MISSED = 2900;
const T_KW_SCORE = 3500;
const T_MORPH = 4700;
const MORPH_MS = 1100;
const T_EDGES = 5500;
const T_SWEEP = 6400;
const SWEEP_MS = 800;
const T_WALK = 7500;
const WALK_STEP = 950;
const T_MEANING = T_WALK + 2 * WALK_STEP + 250;
const T_CTL = T_WALK + 3 * WALK_STEP;
const T_SHORT = 11300;
const T_SCORE = 12600;
const EXIT_MS = 600;

/** Which criterion is in use, for the list on the right. */
const CRIT_WINDOWS: [number, number][] = [
  [T_WALK - 200, T_WALK + 2 * WALK_STEP], // Role priority
  [T_MORPH, T_SWEEP], // Function
  [T_SWEEP, T_WALK - 200], // Seniority
  [T_MEANING - 100, T_SHORT], // Title meaning
];

/* ── Stage ─────────────────────────────────────────────────────────────── */
const W = 480;
const H = 500;
const PILL = { w: 136, h: 52 };
const SEN_Y = 302; // "Head and above" line between levels 1 and 2

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const x = clamp(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const STYLES = stageVars('ps-stage');

export default function PeopleSearch() {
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

  const clock = reduced ? DUR - EXIT_MS - 1 : t;

  return (
    <Section>
      <style>{STYLES}</style>
      <div ref={ref} className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        {/* ── Left: the film ──────────────────────────────────────────── */}
        <div className="order-2 min-w-0 lg:order-1">
          <ScaledStage>
            <Film clock={clock} />
          </ScaledStage>
          <p className="mt-3 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
            Illustrative example · roles only, not real people; logo belongs to its owner
          </p>
        </div>

        {/* ── Right: copy + how Harvin judges a person ────────────────── */}
        <div className="order-1 min-w-0 lg:order-2">
          <Eyebrow>Decision-makers &amp; contacts</Eyebrow>
          <Heading>
            Find the right people inside <Accent>the right companies.</Accent>
          </Heading>
          <Lead>
            Once Harvin knows which companies fit, it looks for the people most likely to buy. You tell Harvin the roles, functions and
            seniority you care about. It searches for them in priority order and matches people by what their role actually means, not just
            by title keywords.
          </Lead>

          <p className="mt-7 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-500 short:mt-5 dark:text-slate-400">
            Find the right decision-makers
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {CRITERIA.map(({ name, desc, Icon }, i) => {
              const [a, b] = CRIT_WINDOWS[i];
              const lit = !reduced && clock >= a && clock < b;
              return (
                <li
                  key={name}
                  className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors duration-300 ${
                    lit
                      ? 'border-slate-900/70 bg-white dark:border-white/40 dark:bg-white/[0.05]'
                      : 'border-slate-200/80 bg-sand-50/60 dark:border-white/[0.07] dark:bg-white/[0.015]'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg transition-colors duration-300 ${
                      lit
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'bg-white text-slate-500 ring-1 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-400 dark:ring-white/10'
                    }`}
                  >
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14.5px] font-semibold text-slate-900 dark:text-white">{name}</span>
                    <span className="mt-0.5 block text-[13px] leading-[1.5] text-slate-500 dark:text-slate-400">{desc}</span>
                  </span>
                </li>
              );
            })}
          </ul>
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
    <div ref={ref} className="ps-stage relative w-full" style={{ height: H * scale }}>
      <div
        className="absolute left-1/2 top-0"
        style={{ width: W, height: H, transform: `translateX(-50%) scale(${scale})`, transformOrigin: 'top center' }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── The film ──────────────────────────────────────────────────────────── */

function Film({ clock }: { clock: number }) {
  const fadeAll = 1 - ease((clock - (DUR - EXIT_MS)) / EXIT_MS);
  const morph = easeInOut((clock - T_MORPH) / MORPH_MS);
  const harvin = clock >= T_MORPH + MORPH_MS * 0.4;
  const sweep = easeInOut((clock - T_SWEEP) / SWEEP_MS);
  const shortlist = ease((clock - T_SHORT) / 600);
  const kwFade = 1 - ease((clock - T_MORPH) / 400);

  // Focus ring: from the target bar to each priority role in turn.
  let ring: { x: number; y: number; o: number } | null = null;
  if (clock >= T_WALK - 400 && clock < T_SHORT) {
    const walkIdx = Math.floor((clock - T_WALK) / WALK_STEP);
    const i = Math.min(RANKED.length - 1, walkIdx);
    const from = i <= 0 ? { x: 240, y: 44 } : { x: RANKED[i - 1].at[0], y: RANKED[i - 1].at[1] };
    const to = RANKED[Math.max(0, i)].at;
    const local = i < 0 ? (clock - (T_WALK - 400)) / 400 : i === 0 ? 1 : (clock - T_WALK - i * WALK_STEP) / 450;
    const m = easeInOut(local);
    ring = { x: lerp(from.x, to[0], m), y: lerp(from.y, to[1], m), o: 1 - ease((clock - (T_SHORT - 400)) / 400) };
  }
  const matched = (n: Node) => !!n.rank && clock >= T_WALK + (n.rank - 1) * WALK_STEP + 300;

  return (
    <div
      className="absolute inset-0"
      style={{ opacity: fadeAll }}
      role="img"
      aria-label="At Etsy, a title search for Finance returns junior roles and misses the Chief Financial Officer and the Treasury and FX Lead. Harvin maps the finance team, keeps head and above, and finds the CFO, VP Finance and the Treasury and FX Lead as Head of Payments, in your priority order."
    >
      <TopBar clock={clock} harvin={harvin} />

      {/* Company label */}
      <div className="absolute left-0 right-0 flex items-center justify-center gap-2" style={{ top: 88 }}>
        <CompanyLogo name="Etsy" className="h-5 w-5 rounded-md" />
        <span className="text-[11.5px] font-medium text-[rgb(var(--ink)/0.55)]">
          {harvin ? 'Etsy · finance team' : 'People at Etsy · title search'}
        </span>
      </div>

      {/* Org-chart edges */}
      <svg className="pointer-events-none absolute inset-0" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {NODES.filter((n) => n.parent).map((n, i) => {
          const p = byId[n.parent!];
          const draw = ease((clock - T_EDGES - i * 60) / 450);
          if (draw <= 0) return null;
          const y1 = p.at[1] + PILL.h / 2;
          const y2 = n.at[1] - PILL.h / 2;
          const my = (y1 + y2) / 2;
          const dim = (n.level >= 2 && sweep > 0.95) || (n.id === 'ctl' && clock >= T_CTL);
          const gone = n.level >= 2 ? 1 - shortlist : 1;
          return (
            <path
              key={n.id}
              d={`M${p.at[0]} ${y1} V${my} H${n.at[0]} V${y2}`}
              fill="none"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - draw}
              strokeWidth={1.2}
              style={{ stroke: `rgb(var(--ink) / ${dim ? 0.08 : 0.22})`, opacity: gone, transition: 'stroke 300ms' }}
            />
          );
        })}
      </svg>

      {/* Seniority sweep */}
      {clock >= T_SWEEP && clock < T_SHORT + 300 && (
        <div
          className="pointer-events-none absolute left-0 right-0"
          style={{ top: lerp(110, SEN_Y, sweep), opacity: 1 - shortlist }}
          aria-hidden="true"
        >
          <div
            className="h-px w-full"
            style={{ background: 'repeating-linear-gradient(90deg, rgb(var(--ink)/0.45) 0 6px, transparent 6px 11px)' }}
          />
          <span
            className="absolute -top-2.5 left-0 rounded-full px-2 py-px text-[10px] font-semibold"
            style={{ background: 'rgb(var(--ink))', color: 'var(--panel)' }}
          >
            Head and above
          </span>
        </div>
      )}

      {/* Keyword-search: missed strip and score */}
      {kwFade > 0 && (
        <>
          <div
            className="absolute left-4 right-4 rounded-xl border border-dashed px-3.5 py-2.5"
            style={{ top: 300, borderColor: 'rgb(var(--ink)/0.22)', opacity: ease((clock - T_MISSED) / 350) * kwFade }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--ink)/0.45)]">Missed by the keyword</p>
            <p className="mt-1 text-[12.5px] font-semibold text-[rgb(var(--ink))]">Chief Financial Officer · Treasury &amp; FX Lead</p>
            <p className="text-[11px] text-[rgb(var(--ink)/0.55)]">Their titles don&rsquo;t contain &ldquo;Finance&rdquo;.</p>
          </div>
          <div
            className="absolute left-4 right-4 flex items-center justify-between rounded-xl px-3.5 py-2.5"
            style={{ top: 392, background: 'rgb(var(--ink)/0.05)', opacity: ease((clock - T_KW_SCORE) / 350) * kwFade }}
          >
            <span className="text-[12px] text-[rgb(var(--ink)/0.65)]">Every result matches the keyword. Most aren&rsquo;t the buyer.</span>
            <span className="text-[13px] font-semibold tabular-nums text-[rgb(var(--ink))]">1 of {KEYWORD_HITS}</span>
          </div>
        </>
      )}

      {/* People */}
      {NODES.map((n, idx) => (
        <Person key={n.id} n={n} idx={idx} clock={clock} morph={morph} sweep={sweep} shortlist={shortlist} matched={matched(n)} />
      ))}

      {/* Title-meaning callout */}
      {clock >= T_MEANING && clock < T_SHORT && (
        <div
          className="absolute rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
          style={{
            left: 240 - 102,
            top: 252 + PILL.h / 2 + 8,
            width: 204,
            background: 'rgb(var(--ink))',
            color: 'var(--panel)',
            opacity: ease((clock - T_MEANING) / 300) * (1 - ease((clock - (T_SHORT - 300)) / 300)),
            transform: `translateY(${(1 - ease((clock - T_MEANING) / 300)) * -6}px)`,
            boxShadow: '0 10px 24px rgb(0 0 0 / calc(var(--sh) * 1.2))',
          }}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles size={11} />
            Title meaning: matches Head of Payments
          </span>
        </div>
      )}

      {/* Controller: senior, but not a target role */}
      {clock >= T_CTL && clock < T_SHORT && (
        <span
          className="absolute rounded-full px-2 py-px text-[10px] font-semibold text-[rgb(var(--ink)/0.6)]"
          style={{
            left: 388 - 52,
            top: 252 + PILL.h / 2 + 6,
            width: 104,
            textAlign: 'center',
            background: 'rgb(var(--ink)/0.07)',
            opacity: ease((clock - T_CTL) / 300),
          }}
        >
          Not a target role
        </span>
      )}

      {/* Focus ring */}
      {ring && (
        <span
          className="pointer-events-none absolute rounded-[16px]"
          style={{
            left: ring.x - PILL.w / 2 - 7,
            top: ring.y - PILL.h / 2 - 7,
            width: PILL.w + 14,
            height: PILL.h + 14,
            border: '2px solid rgb(var(--ember-500) / 0.9)',
            boxShadow: '0 0 0 6px rgb(var(--ember-500) / 0.12), 0 0 24px rgb(var(--ember-500) / 0.25)',
            opacity: ring.o,
          }}
          aria-hidden="true"
        />
      )}

      {/* Shortlist */}
      {shortlist > 0 && <Shortlist clock={clock} appear={shortlist} />}
    </div>
  );
}

function TopBar({ clock, harvin }: { clock: number; harvin: boolean }) {
  const typed = Math.max(0, Math.min(QUERY.length, Math.floor((clock - T_TYPE) / 70)));
  const count = Math.round(2418 * ease((clock - T_COUNT) / 900));
  const swap = ease((clock - T_MORPH) / 500);
  return (
    <div
      className="absolute left-0 right-0 top-4 h-[56px] overflow-hidden rounded-2xl border"
      style={{
        background: 'var(--panel)',
        borderColor: 'rgb(var(--ink)/0.1)',
        boxShadow: '0 14px 34px rgb(0 0 0 / calc(var(--sh) * 0.8))',
      }}
    >
      {/* Keyword search */}
      <div
        className="absolute inset-0 flex items-center gap-2.5 px-4"
        style={{ opacity: 1 - swap, transform: `translateY(${swap * -10}px)` }}
      >
        <Search size={15} className="flex-shrink-0 text-[rgb(var(--ink)/0.45)]" />
        <span className="flex-1 text-[13px] text-[rgb(var(--ink)/0.65)]">
          Title contains{' '}
          <span className="font-semibold text-[rgb(var(--ink))]">
            &ldquo;{QUERY.slice(0, typed)}
            {typed < QUERY.length && (
              <span className="ml-px inline-block h-[13px] w-[2px] translate-y-[2px] animate-pulse bg-[rgb(var(--ink))]" />
            )}
            {typed >= QUERY.length && '”'}
          </span>
        </span>
        <span className="text-[12px] tabular-nums text-[rgb(var(--ink)/0.5)]">{count.toLocaleString('en-US')} results</span>
      </div>

      {/* Harvin: targets in priority order */}
      {harvin && (
        <div
          className="absolute inset-0 flex items-center gap-1.5 px-3"
          style={{ opacity: swap, transform: `translateY(${(1 - swap) * 10}px)` }}
        >
          <span
            className="mr-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold"
            style={{ background: 'rgb(var(--ink))', color: 'var(--panel)' }}
          >
            <Sparkles size={11} />
            Harvin
          </span>
          {TARGETS.map((tg, i) => {
            const found = clock >= T_WALK + i * WALK_STEP + 300;
            return (
              <span
                key={tg}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-[3px] text-[11px] font-medium"
                style={{
                  borderColor: `rgb(var(--ink) / ${found ? 0.5 : 0.12})`,
                  color: 'rgb(var(--ink))',
                  background: found ? 'rgb(var(--ink)/0.05)' : 'transparent',
                  transition: 'all 250ms',
                }}
              >
                <span className="text-[10px] font-bold text-ember-500">{i + 1}</span>
                {tg}
                {found && <Check size={10} strokeWidth={3} />}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Person({
  n,
  idx,
  clock,
  morph,
  sweep,
  shortlist,
  matched,
}: {
  n: Node;
  idx: number;
  clock: number;
  morph: number;
  sweep: number;
  shortlist: number;
  matched: boolean;
}) {
  // Position: list slot during the keyword search, org chart after the morph.
  const listPos = n.hit ? LIST[n.hit.slot] : n.at;
  const x = lerp(listPos[0], n.at[0], morph);
  const y = lerp(listPos[1], n.at[1], morph);

  // Visibility
  const hitIn = n.hit ? ease((clock - T_HITS - n.hit.slot * 180) / 320) : 0;
  const orgIn = n.hit ? 1 : ease((clock - T_MORPH - 300 - idx * 50) / 400);
  const appear = clock < T_MORPH ? hitIn : orgIn;

  // States
  const verdictOn = n.hit && clock >= T_VERDICT + n.hit.slot * 200 && clock < T_MORPH + 200;
  const struck = !!(n.hit && !n.hit.buyer && verdictOn);
  const junior = n.level >= 2 && sweep > 0.95;
  const offTarget = n.id === 'ctl' && clock >= T_CTL;
  const dim = clock >= T_MORPH ? junior || offTarget : struck;
  const leave = n.level >= 2 || offTarget ? shortlist : 0;
  const lift = n.rank ? shortlist : 0;

  return (
    <div
      className="absolute flex items-center gap-2 rounded-xl border px-2"
      style={{
        left: x - PILL.w / 2,
        top: y - PILL.h / 2,
        width: PILL.w,
        height: PILL.h,
        opacity: appear * (dim ? 0.38 : 1) * (1 - leave) * (1 - lift),
        transform: `scale(${(0.9 + 0.1 * appear) * (matched ? 1.04 : 1)})`,
        background: matched ? 'rgb(var(--ink))' : 'var(--panel)',
        borderColor: `rgb(var(--ink) / ${matched ? 1 : 0.12})`,
        boxShadow: matched ? '0 12px 28px rgb(0 0 0 / calc(var(--sh) * 1.4))' : '0 4px 14px rgb(0 0 0 / calc(var(--sh) * 0.45))',
        filter: dim ? 'grayscale(1)' : 'none',
        transition: 'background 300ms, border-color 300ms, box-shadow 300ms, transform 300ms',
      }}
    >
      <span
        className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full"
        style={{
          background: matched ? 'var(--panel)' : 'rgb(var(--ink)/0.07)',
          color: matched ? 'rgb(var(--ink))' : 'rgb(var(--ink)/0.6)',
        }}
      >
        <UserRound size={14} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`line-clamp-2 block text-[11px] font-semibold leading-[1.15] ${struck && clock < T_MORPH ? 'line-through' : ''}`}
          style={{ color: matched ? 'var(--panel)' : 'rgb(var(--ink))' }}
        >
          {n.title}
        </span>
        <span className="mt-px block truncate text-[9.5px]" style={matched ? { color: 'var(--panel)', opacity: 0.7 } : { color: 'rgb(var(--ink)/0.5)' }}>
          {verdictOn && n.hit ? n.hit.verdict : n.sub}
        </span>
      </span>
      {matched && n.rank && (
        <span className="absolute -left-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-slate-950 dark:bg-white text-[10.5px] font-bold text-pure dark:text-slate-950 shadow">
          {n.rank}
        </span>
      )}
      {n.hit?.buyer && verdictOn && (
        <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[rgb(var(--ink))] text-[var(--panel)]">
          <Check size={9} strokeWidth={3.5} />
        </span>
      )}
    </div>
  );
}

function Shortlist({ clock, appear }: { clock: number; appear: number }) {
  const score = ease((clock - T_SCORE) / 400);
  return (
    <div
      className="absolute left-0 right-0 overflow-hidden rounded-2xl border"
      style={{
        top: 112,
        background: 'var(--panel)',
        borderColor: 'rgb(var(--ink)/0.1)',
        boxShadow: '0 24px 60px rgb(0 0 0 / calc(var(--sh) * 1.1))',
        opacity: appear,
        transform: `translateY(${(1 - appear) * 24}px)`,
      }}
    >
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: 'rgb(var(--ink)/0.08)' }}>
        <span className="flex items-center gap-2">
          <CompanyLogo name="Etsy" className="h-6 w-6 rounded-md" />
          <span className="text-[13.5px] font-semibold text-[rgb(var(--ink))]">Buyers at Etsy, in your order</span>
        </span>
        <span className="text-[11px] font-medium text-[rgb(var(--ink)/0.5)]">Finance · head and above</span>
      </div>
      <ol>
        {RANKED.map((n, i) => {
          const e = ease((clock - T_SHORT - 250 - i * 260) / 380);
          const why = i === 2 ? 'Matched as Head of Payments by title meaning' : `Matches target role ${i + 1}: ${TARGETS[i]}`;
          return (
            <li
              key={n.id}
              className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
              style={{ borderColor: 'rgb(var(--ink)/0.06)', opacity: e, transform: `translateX(${(1 - e) * -16}px)` }}
            >
              <span className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-full bg-slate-950 dark:bg-white text-[11px] font-bold text-pure dark:text-slate-950">
                {i + 1}
              </span>
              <span
                className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full"
                style={{ background: 'rgb(var(--ink))', color: 'var(--panel)' }}
              >
                <UserRound size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold text-[rgb(var(--ink))]">{n.title}</span>
                <span className="block truncate text-[11.5px] text-[rgb(var(--ink)/0.55)]">{why}</span>
              </span>
              <span
                className="flex-shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                style={{ background: 'rgb(var(--ink)/0.07)', color: 'rgb(var(--ink)/0.75)' }}
              >
                {n.sub.split(' · ')[0]}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Scoreboard */}
      <div className="grid grid-cols-2 border-t" style={{ borderColor: 'rgb(var(--ink)/0.08)', opacity: score }}>
        <div className="px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--ink)/0.45)]">Title keyword search</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[24px] font-semibold leading-none tabular-nums text-[rgb(var(--ink)/0.4)]">1</span>
            <span className="text-[11.5px] text-[rgb(var(--ink)/0.55)]">of {KEYWORD_HITS} results was a buyer</span>
          </p>
        </div>
        <div className="border-l px-4 py-3" style={{ borderColor: 'rgb(var(--ink)/0.08)' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--ink)/0.45)]">Harvin</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[24px] font-semibold leading-none tabular-nums text-[rgb(var(--ink))]">3</span>
            <span className="text-[11.5px] text-[rgb(var(--ink)/0.55)]">of 3 target roles found</span>
          </p>
        </div>
      </div>
      <p className="px-4 pb-3 text-[11.5px] text-[rgb(var(--ink)/0.6)]" style={{ opacity: score }}>
        Only people who match your target roles, in your order.
      </p>
    </div>
  );
}
