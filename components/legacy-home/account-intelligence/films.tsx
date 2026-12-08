'use client';

import { useEffect, useRef, useState } from 'react';
import { Banknote, Briefcase, Building2, Check, Cpu, FileSpreadsheet, Globe, Loader2, Mail, Newspaper, Phone, Plus, Users, X, Zap } from 'lucide-react';
import { Accent, Eyebrow, Heading, Lead, Section, TextLink } from '../ui';
import { CompanyLogo, Count, DemoCursor, FitRing, stageVars } from '../data-building/shared';

/*
 * The three "film" sections of Account Intelligence — The problem, How it
 * works and Signal types — built exactly like Data Building's Problem and
 * How it works:
 *
 *  - a chromeless stage (stageVars theme) where floating panels play a scene
 *    that is a pure function of a requestAnimationFrame clock `t`;
 *  - scenes ease in and blur out between chapters;
 *  - a clickable chapter list beside the stage: the active row opens, its
 *    checklist ticks as the scene plays, and a rule along its bottom fills.
 *
 * Real company logos; roles only; signals and scores are examples.
 */

const STYLES =
  stageVars('ai-stage') +
  `
  @keyframes aiShimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @keyframes aiPop { from { opacity: 0; transform: scale(.7); } to { opacity: 1; transform: none; } }
  .ai-pop { animation: aiPop .4s cubic-bezier(.3,1.4,.5,1) both; }
  .ai-shimmer {
    color: transparent;
    background: linear-gradient(90deg, rgb(var(--ink)/.18) 0%, rgb(var(--ink)/.6) 50%, rgb(var(--ink)/.18) 100%);
    background-size: 200% 100%;
    -webkit-background-clip: text; background-clip: text;
    animation: aiShimmer 1.6s linear infinite;
  }
  @media (prefers-reduced-motion: reduce) { .ai-pop, .ai-shimmer { animation: none; } }
`;

/* ── helpers ───────────────────────────────────────────────────────────── */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const x = clamp(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const bez = (p0: number, p1: number, p2: number, p3: number, f: number) => {
  const u = 1 - f;
  return u * u * u * p0 + 3 * u * u * f * p1 + 3 * u * f * f * p2 + f * f * f * p3;
};

const ENTER_MS = 650;
const EXIT_MS = 500;

/** Chapter player: scene index + its local clock, looping while in view. */
function useScenes(durs: number[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ scene, t }, setPos] = useState({ scene: 0, t: 0 });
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
      setPos((p) => (p.t + dt >= durs[p.scene] ? { scene: (p.scene + 1) % durs.length, t: 0 } : { scene: p.scene, t: p.t + dt }));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, durs]);

  const dur = durs[scene];
  const clock = reduced ? dur - EXIT_MS - 1 : t;
  return {
    ref,
    scene,
    clock,
    p: clock / dur,
    enter: reduced ? 1 : ease(clock / ENTER_MS),
    exit: reduced ? 0 : easeInOut((clock - (dur - EXIT_MS)) / EXIT_MS),
    go: (i: number) => setPos({ scene: i, t: 0 }),
  };
}

/** Floating card painted with the stage's theme variables. */
function Panel({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[rgb(var(--ink)/0.09)] bg-[var(--panel)] shadow-[0_30px_70px_rgb(0_0_0/var(--sh))] ${className}`} style={style}>
      {children}
    </div>
  );
}

const Shimmer = ({ children }: { children: React.ReactNode }) => <span className="ai-shimmer text-[12.5px] font-medium">{children}</span>;
const Micro = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--ink)/0.4)] ${className}`}>{children}</p>
);

function Appear({ at, t, children, className = '' }: { at: number; t: number; children: React.ReactNode; className?: string }) {
  const e = ease((t - at) / 380);
  return (
    <span className={className} style={{ opacity: e, transform: `translateY(${(1 - e) * 6}px) scale(${0.96 + 0.04 * e})`, display: 'inline-flex' }}>
      {children}
    </span>
  );
}

/** Chromeless stage: the active scene eases in and blurs out on the chapter clock. */
function Stage({ scene, enter, exit, label, children, note, height = 'min-h-[460px] sm:min-h-[500px]' }: { scene: number; enter: number; exit: number; label: string; children: React.ReactNode; note: string; height?: string }) {
  return (
    <div className={`ai-stage relative flex items-center justify-center py-2 ${height}`} role="img" aria-label={label}>
      <div
        key={scene}
        className="flex w-full justify-center will-change-transform"
        style={{
          opacity: enter * (1 - exit),
          transform: `translateY(${(1 - enter) * 14}px) scale(${0.95 + 0.05 * enter + 0.04 * exit})`,
          filter: enter < 1 || exit > 0 ? `blur(${(1 - enter) * 8 + exit * 6}px)` : undefined,
        }}
      >
        {children}
      </div>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-[11px] text-slate-400 dark:text-slate-500">{note}</p>
    </div>
  );
}

type Chapter = { n: string; title: string; verb?: string; lead?: string; items: string[]; mark?: 'check' | 'x' };

/** When each checklist item ticks, as a fraction of its scene. */
const tickAt = (j: number, n: number) => 0.12 + (0.7 * j) / Math.max(1, n - 1);

function Chapters({ list, scene, p, go, compact = false }: { list: Chapter[]; scene: number; p: number; go: (i: number) => void; compact?: boolean }) {
  return (
    <ol className="border-t border-slate-200 dark:border-white/[0.08] lg:self-center">
      {list.map((s, i) => {
        const active = i === scene;
        const done = i < scene;
        const MarkIcon = s.mark === 'x' ? X : Check;
        return (
          <li key={s.n} className="relative border-b border-slate-200 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={active ? 'step' : undefined}
              className={`group flex w-full items-start gap-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-white/40 ${compact ? 'py-3' : 'py-5'}`}
            >
              <span className={`w-7 flex-shrink-0 pt-[3px] font-mono text-[13px] tabular-nums transition-colors duration-500 ${active ? 'text-ember-500 dark:text-ember-400' : done ? 'text-slate-500 dark:text-white/45' : 'text-slate-400 dark:text-white/25'}`}>
                {s.n}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className={`${compact ? 'text-[16.5px]' : 'text-[18px]'} font-semibold tracking-[-0.015em] transition-colors duration-500 ${active ? 'text-slate-900 dark:text-white' : 'text-slate-400 group-hover:text-slate-700 dark:text-white/45 dark:group-hover:text-white/75'}`}>
                    {s.title}
                  </span>
                  {s.verb && (
                    <span className={`flex-shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-500 ${active ? 'text-slate-500 dark:text-white/55' : 'text-slate-400 dark:text-white/25'}`}>
                      {s.verb}
                    </span>
                  )}
                </span>
                <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${active ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <span className="overflow-hidden">
                    {s.lead && <span className="block pt-2 text-[14px] text-slate-600 dark:text-slate-400">{s.lead}</span>}
                    <span className={`grid gap-x-4 gap-y-2 ${compact ? 'pt-2' : 'pt-3'} ${s.items.length > 3 || compact ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {s.items.map((it, j) => {
                        const on = active && p >= tickAt(j, s.items.length);
                        return (
                          <span key={it} className="flex items-center gap-2 text-[13px]">
                            <span className={`grid h-4 w-4 flex-shrink-0 place-items-center rounded-full border transition-all duration-500 ${on ? 'border-transparent bg-slate-900 text-white dark:bg-white dark:text-[#0A0908]' : 'border-slate-300 text-transparent dark:border-white/15'}`}>
                              <MarkIcon size={10} strokeWidth={3.4} />
                            </span>
                            <span className={`transition-colors duration-500 ${on ? 'text-slate-800 dark:text-white/85' : 'text-slate-400 dark:text-white/35'}`}>{it}</span>
                          </span>
                        );
                      })}
                    </span>
                  </span>
                </span>
              </span>
            </button>
            <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px">
              <span className="block h-full bg-slate-900/60 dark:bg-white/70" style={{ width: `${active ? p * 100 : 0}%` }} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ═══ THE PROBLEM ═══════════════════════════════════════════════════════════
 * 01 A static list goes stale while the accounts on it change: example
 *    signals pop up beside rows and get stamped "Not in your list".
 * 02 Researching one account: six source tabs fan out around it, each
 *    sending a fragment along a link — none of them tells the story. */

const P_CHAPTERS: Chapter[] = [
  { n: '01', title: 'A static account list', lead: 'The list doesn’t tell you:', items: ['Which accounts changed this week', 'Whether a company is worth the effort', 'Who to contact once something changes'], mark: 'x' },
  { n: '02', title: 'Researching one account', lead: 'Every tab holds a piece. None tells the story.', items: ['Company website', 'News search', 'Funding database', 'Careers page', 'Contact-data tool', 'Notes'] },
];
const P_DURS = [7600, 8000];

const STALE = ['Etsy', 'HubSpot', 'Instacart', 'Mailchimp', 'eBay'];
const S_ROW = 46;
const S_HEAD = 54;
const MISSED = [
  { row: 1, at: 900, icon: Users, text: 'A new finance leader joins' },
  { row: 3, at: 3500, icon: Banknote, text: 'Raises a new round' },
  { row: 0, at: 6100, icon: Briefcase, text: 'Hiring across finance roles' },
];
const S_SUM = 6500;

function SceneStale({ t }: { t: number }) {
  const weeks = 2 + Math.floor(ease(t / 5200) * 5);
  const age = clamp(t / 5200);
  return (
    <div className="relative w-full max-w-[470px] pr-0 sm:pr-24">
      <Panel>
        <div className="flex items-center gap-2.5 border-b border-[rgb(var(--ink)/0.07)] px-4 py-3" style={{ height: S_HEAD }}>
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <FileSpreadsheet size={14} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-[rgb(var(--ink))]">accounts_export.csv</span>
            <span className="block text-[11px] text-[rgb(var(--ink)/0.45)]">Static · not updated since export</span>
          </span>
          <span className="rounded-full bg-[rgb(var(--ink)/0.06)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[rgb(var(--ink)/0.6)]">{weeks} weeks old</span>
        </div>
        {STALE.map((n, i) => {
          const enter = ease((t - i * 110) / 420);
          return (
            <div
              key={n}
              className="flex items-center gap-2.5 border-b border-[rgb(var(--ink)/0.05)] px-4 last:border-b-0"
              style={{ height: S_ROW, opacity: enter * (1 - age * 0.35), filter: `grayscale(${age})`, transform: `translateX(${(1 - enter) * -10}px)` }}
            >
              <CompanyLogo name={n} className="h-6 w-6 rounded-md" />
              <span className="flex-1 text-[13px] font-semibold text-[rgb(var(--ink))]">{n}</span>
              <span className="text-[11.5px] tabular-nums text-[rgb(var(--ink)/0.4)]">checked {(weeks * 7 + i * 3)}d ago</span>
            </div>
          );
        })}
      </Panel>

      {/* what changed, that the list never shows */}
      {MISSED.map((m) => {
        const e = ease((t - m.at) / 380);
        const stamp = ease((t - m.at - 900) / 300);
        const MI = m.icon;
        if (e <= 0) return null;
        return (
          <div
            key={m.text}
            className="absolute right-0 z-10 w-[210px] rounded-lg border border-[rgb(var(--ink)/0.1)] bg-[var(--panel)] px-2.5 py-2 shadow-[0_14px_34px_rgb(0_0_0/var(--sh))]"
            style={{ top: S_HEAD + m.row * S_ROW + 4, opacity: e * (1 - stamp * 0.45), transform: `translateX(${(1 - e) * 16}px) scale(${0.96 + 0.04 * e})` }}
          >
            <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[rgb(var(--ink))]">
              <MI size={12} className="text-ember-500" /> {STALE[m.row]} · {m.text}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 rounded bg-red-500/10 px-1.5 py-[1px] text-[10px] font-semibold text-red-600 dark:text-red-300" style={{ opacity: stamp }}>
              <X size={9} strokeWidth={3} /> Not in your list
            </p>
          </div>
        );
      })}

      {t >= S_SUM && (
        <span className="ai-pop absolute -bottom-12 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[rgb(var(--ink))] px-3 py-1.5 text-[12px] font-semibold text-[var(--panel)] shadow-[0_14px_34px_rgb(0_0_0/var(--sh))]">
          3 changes this week · 0 in your list
        </span>
      )}
    </div>
  );
}

const TABS = [
  { name: 'Company website', bit: 'What they do' },
  { name: 'News search', bit: 'What changed' },
  { name: 'Funding database', bit: 'Latest round' },
  { name: 'Careers page', bit: 'Who they hire' },
  { name: 'Contact-data tool', bit: 'Who to reach' },
  { name: 'Notes', bit: 'Your guess' },
];
const T_FROM = 900;
const T_STEP = 1080;
const T_CARD = 62;
const T_GAP = 12;
const T_COL = 3 * T_CARD + 2 * T_GAP;
const T_LINK = 44;
const T_DONE = T_FROM + T_STEP * TABS.length + 300;

function TabCard({ tab, i, t }: { tab: (typeof TABS)[number]; i: number; t: number }) {
  const at = T_FROM + i * T_STEP;
  const e = ease((t - at) / 420);
  const fill = ease((t - at - 250) / 600);
  return (
    <div
      className="rounded-lg border border-[rgb(var(--ink)/0.09)] bg-[var(--panel)] px-2.5 py-2 shadow-[0_14px_34px_rgb(0_0_0/var(--sh))]"
      style={{ height: T_CARD, opacity: e, transform: `translateX(${(1 - e) * (i < 3 ? -14 : 14)}px)` }}
    >
      <p className="flex items-center gap-1.5 truncate text-[11px] font-semibold text-[rgb(var(--ink))]">
        <span className="h-2 w-2 flex-shrink-0 rounded-full bg-[rgb(var(--ink)/0.25)]" /> {tab.name}
      </p>
      <span className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-[rgb(var(--ink)/0.07)]">
        <span className="block h-full rounded-full bg-[rgb(var(--ink)/0.45)]" style={{ width: `${fill * 100}%` }} />
      </span>
      <p className="mt-1 truncate text-[10.5px] text-[rgb(var(--ink)/0.5)]" style={{ opacity: fill }}>
        {tab.bit}
      </p>
    </div>
  );
}

function Links({ t, side }: { t: number; side: 'l' | 'r' }) {
  return (
    <svg viewBox={`0 0 ${T_LINK} ${T_COL}`} className="hidden h-[210px] w-[44px] sm:block" aria-hidden="true" fill="none">
      {[0, 1, 2].map((k) => {
        const i = side === 'l' ? k : k + 3;
        const at = T_FROM + i * T_STEP;
        const yA = k * (T_CARD + T_GAP) + T_CARD / 2;
        const yB = T_COL / 2 + (k - 1) * 12;
        const [x0, y0, x1, y1] = side === 'l' ? [0, yA, T_LINK, yB] : [T_LINK, yA, 0, yB];
        const draw = ease((t - at) / 500);
        const packets = [0, 1].map((n) => (t - (at + 300 + n * 380)) / 620).filter((f) => f > 0 && f < 1);
        return (
          <g key={k}>
            <path d={`M${x0} ${y0} C ${T_LINK / 2} ${y0}, ${T_LINK / 2} ${y1}, ${x1} ${y1}`} style={{ stroke: 'rgb(var(--ink)/0.22)' }} strokeWidth="1" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
            {packets.map((f, n) => (
              <circle key={n} cx={bez(x0, T_LINK / 2, T_LINK / 2, x1, f)} cy={bez(y0, y0, y1, y1, f)} r="2.2" style={{ fill: 'rgb(var(--ink))' }} opacity={Math.sin(Math.PI * f)} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function SceneTabs({ t }: { t: number }) {
  const open = TABS.filter((_, i) => t >= T_FROM + i * T_STEP).length;
  const done = t >= T_DONE;
  return (
    <div className="grid w-full max-w-[640px] grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_44px_170px_44px_1fr] sm:gap-0">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-3">
        {TABS.slice(0, 3).map((tab, i) => (
          <TabCard key={tab.name} tab={tab} i={i} t={t} />
        ))}
      </div>
      <Links t={t} side="l" />
      <Panel className="bg-[var(--panel2)]" style={{ opacity: ease(t / 400) }}>
        <div className="flex flex-col items-center px-3 py-4 text-center">
          <CompanyLogo name="Etsy" className="h-11 w-11 rounded-xl" />
          <p className="mt-2 text-[14px] font-semibold text-[rgb(var(--ink))]">Etsy</p>
          <p className="mt-0.5 h-4">{done ? <span className="ai-pop inline-block text-[11.5px] font-semibold text-red-600 dark:text-red-300">No single story</span> : <Shimmer>Researching…</Shimmer>}</p>
          <span className={`mt-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors duration-300 ${open >= 5 ? 'bg-red-500/10 text-red-600 dark:text-red-300' : 'bg-[rgb(var(--ink)/0.06)] text-[rgb(var(--ink)/0.6)]'}`}>
            {open} {open === 1 ? 'tab' : 'tabs'} open
          </span>
          <div className="mt-3 flex w-full flex-wrap justify-center gap-1">
            {TABS.slice(0, open).map((tab, i) => (
              <Appear key={tab.bit} at={T_FROM + i * T_STEP + 850} t={t}>
                <span className="rounded border border-[rgb(var(--ink)/0.08)] px-1.5 py-[1px] text-[10px] text-[rgb(var(--ink)/0.55)]">{tab.bit}</span>
              </Appear>
            ))}
          </div>
        </div>
      </Panel>
      <Links t={t} side="r" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-3">
        {TABS.slice(3).map((tab, k) => (
          <TabCard key={tab.name} tab={tab} i={k + 3} t={t} />
        ))}
      </div>
    </div>
  );
}

const P_SCENES = [SceneStale, SceneTabs];

export function ProblemFilm() {
  const { ref, scene, clock, p, enter, exit, go } = useScenes(P_DURS);
  const Scene = P_SCENES[scene];
  return (
    <Section>
      <style>{STYLES}</style>
      <div ref={ref} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
        <Stage
          scene={scene}
          enter={enter}
          exit={exit}
          label={scene === 0 ? 'A static account export goes stale while the accounts on it change.' : 'Researching one account takes six tabs, and none of them tells the whole story.'}
          note="Illustrative example. Logos belong to their owners; signals are examples, not real events."
        >
          <Scene t={clock} />
        </Stage>
        <div>
          <Eyebrow>The problem</Eyebrow>
          <Heading>
            Your team already has a list of accounts. <Accent>It still has to work out which ones deserve attention today.</Accent>
          </Heading>
          <div className="mt-8">
            <Chapters list={P_CHAPTERS} scene={scene} p={p} go={go} />
          </div>
          <p className="mt-7 text-[clamp(18px,1.7vw,22px)] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white">
            More account data doesn’t automatically mean <Accent>better timing.</Accent>
          </p>
        </div>
      </div>
    </Section>
  );
}

/* ═══ HOW IT WORKS ══════════════════════════════════════════════════════════
 * 01 Understand  the shared Company Profile fills in.
 * 02 Watch       a radar sweeps your accounts; signal types switch on and
 *                accounts ping as something changes.
 * 03 Prioritize  fit rings score each account, signals land, the list
 *                re-sorts and the top account becomes "Work now".
 * 04 Act         the decision-maker's email and phone are found, then the
 *                cursor opens Account 360. */

const H_CHAPTERS: Chapter[] = [
  { n: '01', verb: 'Understand', title: 'Your business', items: ['What you sell', 'Who converted', 'Who didn’t', 'Your Target Profile'] },
  { n: '02', verb: 'Watch', title: 'Your accounts', items: ['Lists you build in Harvin', 'Accounts you upload', '20+ signal types'] },
  { n: '03', verb: 'Prioritize', title: 'Fit and timing', items: ['Company Fit', 'Fresh signals', 'Why now, in one line'] },
  { n: '04', verb: 'Act', title: 'People and context', items: ['Decision-makers', 'Verified email', 'Direct/mobile phone', 'Account 360'] },
];
const H_DURS = [5600, 6000, 6400, 6400];

function SceneUnderstand({ t }: { t: number }) {
  const saved = t >= 4300;
  const rows: { k: string; at: number; v: React.ReactNode }[] = [
    { k: 'What you sell', at: 700, v: <span className="truncate">Cross-border payouts for marketplaces</span> },
    {
      k: 'Who converted',
      at: 1300,
      v: (
        <span className="flex gap-1">
          {['Etsy', 'eBay', 'Instacart'].map((n, i) => (
            <Appear key={n} at={1300 + i * 160} t={t}>
              <CompanyLogo name={n} className="h-5 w-5 rounded" />
            </Appear>
          ))}
        </span>
      ),
    },
    {
      k: 'Who didn’t',
      at: 2100,
      v: (
        <span className="flex items-center gap-1.5">
          <span className="opacity-50 grayscale">
            <CompanyLogo name="Ford" className="h-5 w-5 rounded" />
          </span>
          <span className="rounded border border-[rgb(var(--ink)/0.08)] px-1.5 text-[10.5px] text-[rgb(var(--ink)/0.5)] line-through">Single-country retail</span>
        </span>
      ),
    },
    {
      k: 'Target Profile',
      at: 2700,
      v: (
        <span className="flex flex-wrap gap-1">
          {['CFO', 'VP Finance', 'Head of Payments'].map((r, i) => (
            <Appear key={r} at={2700 + i * 200} t={t}>
              <span className="rounded-md border border-emerald-400/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10.5px] text-emerald-700 dark:text-emerald-200">{r}</span>
            </Appear>
          ))}
        </span>
      ),
    },
  ];
  return (
    <div className="w-full max-w-[460px]">
      <Panel className="bg-[var(--panel2)]">
        <div className="flex items-center gap-2.5 border-b border-[rgb(var(--ink)/0.07)] px-4 py-3">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[rgb(var(--ink)/0.07)] text-[rgb(var(--ink)/0.8)]">
            <Building2 size={14} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-[rgb(var(--ink))]">Company Profile</span>
            <span className="block text-[11px] text-[rgb(var(--ink)/0.45)]">Shared with Data Building</span>
          </span>
          {saved ? (
            <span className="ai-pop inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
              <Check size={11} strokeWidth={3} /> Saved
            </span>
          ) : (
            <Shimmer>Learning…</Shimmer>
          )}
        </div>
        <dl className="space-y-3 px-4 py-4">
          {rows.map((r) => (
            <div key={r.k} className="grid grid-cols-[100px_1fr] items-center gap-3 text-[12.5px]">
              <dt className="text-[rgb(var(--ink)/0.45)]">{r.k}</dt>
              <dd className="relative h-[22px]">
                <span className="absolute inset-y-[5px] left-0 w-32 rounded bg-[rgb(var(--ink)/0.06)]" style={{ opacity: 1 - ease((t - r.at) / 300) }} />
                <Appear at={r.at} t={t} className="absolute inset-0 items-center font-medium text-[rgb(var(--ink))]">
                  {r.v}
                </Appear>
              </dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-[rgb(var(--ink)/0.07)] px-4 py-3" style={{ opacity: 0.3 + 0.7 * ease((t - 3500) / 400) }}>
          <p className="text-[11.5px] text-[rgb(var(--ink)/0.6)]">
            <span className="font-semibold text-[rgb(var(--ink))]">Used everywhere:</span> fit, signals and people all come from this one profile.
          </p>
        </div>
      </Panel>
    </div>
  );
}

const RADAR = ['Etsy', 'eBay', 'Twilio', 'HubSpot', 'Mailchimp', 'Instacart', 'Gusto', 'DoorDash', 'Walmart', 'Stripe', 'PayPal', 'Coinbase'];
const R_POS = RADAR.map((_, i) => {
  const c = i % 4;
  const r = Math.floor(i / 4);
  const x = 14 + c * 24 + (r % 2) * 6; // %
  const y = 22 + r * 28;
  const ang = (Math.atan2(y - 50, x - 50) * 180) / Math.PI + 90;
  return { x, y, ang: (ang + 360) % 360 };
});
const SWEEP = 2400;
const PINGS = [
  { i: 5, at: 2600, label: 'Hiring' },
  { i: 3, at: 3800, label: 'Leadership change' },
  { i: 0, at: 4800, label: 'Expansion' },
];
const R_TYPES = [
  { l: 'Leadership', i: Users },
  { l: 'Funding', i: Banknote },
  { l: 'Hiring', i: Briefcase },
  { l: 'Expansion', i: Globe },
  { l: 'Technology', i: Cpu },
  { l: 'News', i: Newspaper },
];

function SceneWatch({ t }: { t: number }) {
  const sweep = ((t / SWEEP) * 360) % 360;
  return (
    <div className="grid w-full max-w-[620px] grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_190px]">
      <Panel className="relative h-[280px]">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {[0.3, 0.55, 0.8].map((k) => (
            <span key={k} className="absolute left-1/2 top-1/2 rounded-full border border-[rgb(var(--ink)/0.07)]" style={{ width: `${k * 140}%`, height: `${k * 200}%`, transform: 'translate(-50%,-50%)' }} />
          ))}
          <span
            className="absolute left-1/2 top-1/2 h-[200%] w-[200%]"
            style={{
              transform: `translate(-50%,-50%) rotate(${sweep}deg)`,
              background: 'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgb(var(--ember-400)/0.16) 355deg, rgb(var(--ember-400)/0.32) 360deg)',
            }}
          />
        </div>
        {RADAR.map((n, i) => {
          const pos = R_POS[i];
          const enter = ease((t - i * 70) / 400);
          const since = (sweep - pos.ang + 360) % 360;
          const lit = t > 200 ? Math.max(0, 1 - since / 90) : 0;
          const ping = PINGS.find((pg) => pg.i === i);
          const pd = ping ? t - ping.at : -1;
          return (
            <div key={n} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%`, opacity: enter * (0.45 + 0.55 * lit) }}>
              {pd >= 0 && pd < 900 && (
                <span className="absolute left-1/2 top-1/2 h-10 w-10 rounded-full border-2 border-ember-500" style={{ transform: `translate(-50%,-50%) scale(${0.6 + (pd / 900) * 1.3})`, opacity: 1 - pd / 900 }} />
              )}
              <span className={`block rounded-lg ${pd >= 0 ? 'ring-2 ring-ember-500 ring-offset-2 ring-offset-[var(--panel)]' : ''}`}>
                <CompanyLogo name={n} className="h-8 w-8 rounded-lg" />
              </span>
              {ping && pd >= 0 && (
                <span className="ai-pop absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-slate-950 dark:bg-white px-1.5 py-[1px] text-[9.5px] font-semibold text-pure dark:text-slate-950">{ping.label}</span>
              )}
            </div>
          );
        })}
      </Panel>
      <Panel className="bg-[var(--panel2)] p-3.5">
        <Micro>Watching</Micro>
        <p className="mt-1 text-[24px] font-semibold leading-none tracking-[-0.02em] text-[rgb(var(--ink))]">
          <Count to={1284} run={t > 300} ms={1600} format={(v) => v.toLocaleString('en-US')} />
        </p>
        <p className="text-[11px] text-[rgb(var(--ink)/0.45)]">accounts</p>
        <Micro className="mt-4">For</Micro>
        <div className="mt-2 flex flex-wrap gap-1">
          {R_TYPES.map((ty, i) => {
            const TI = ty.i;
            return (
              <Appear key={ty.l} at={700 + i * 220} t={t}>
                <span className="inline-flex items-center gap-1 rounded-md border border-[rgb(var(--ink)/0.1)] px-1.5 py-0.5 text-[10.5px] text-[rgb(var(--ink)/0.7)]">
                  <TI size={10} /> {ty.l}
                </span>
              </Appear>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-[rgb(var(--ink)/0.5)]" style={{ opacity: ease((t - 2200) / 400) }}>
          + 14 more signal types
        </p>
      </Panel>
    </div>
  );
}

const PR = [
  { name: 'Gusto', fit: 66, at: 0, sig: '' },
  { name: 'Instacart', fit: 79, at: 2300, sig: 'Hiring across finance roles' },
  { name: 'Ford', fit: 24, at: 3500, sig: 'A new finance leader joins' },
  { name: 'HubSpot', fit: 84, at: 0, sig: '' },
  { name: 'Etsy', fit: 92, at: 2900, sig: 'Enters a new market' },
];
const PR_ROW = 52;
const PR_SORT = 4300;
const PR_RANK = (() => {
  const s = PR.map((r, i) => ({ i, work: r.at > 0 && r.fit >= 60, fit: r.fit })).sort((a, b) => Number(b.work) - Number(a.work) || b.fit - a.fit);
  return PR.map((_, i) => s.findIndex((x) => x.i === i));
})();

function ScenePrioritize({ t }: { t: number }) {
  const sort = easeInOut((t - PR_SORT) / 750);
  const top = ease((t - PR_SORT - 750) / 400);
  return (
    <div className="w-full max-w-[480px]">
      <Panel>
        <div className="flex items-center justify-between border-b border-[rgb(var(--ink)/0.07)] px-4 py-3">
          <span className="text-[13px] font-semibold text-[rgb(var(--ink))]">Your watchlist</span>
          {t < PR_SORT ? <Shimmer>Scoring fit and timing…</Shimmer> : <span className="ai-pop text-[11.5px] font-semibold text-[rgb(var(--ink)/0.6)]">Sorted by priority</span>}
        </div>
        <div className="relative" style={{ height: PR.length * PR_ROW }}>
          {PR.map((r, i) => {
            const y = lerp(i * PR_ROW, PR_RANK[i] * PR_ROW, sort);
            const scan = t > 250 + i * 280;
            const e = r.at ? ease((t - r.at) / 420) : 0;
            const ping = r.at ? t - r.at : -1;
            const work = r.at > 0 && r.fit >= 60 && t >= PR_SORT;
            return (
              <div
                key={r.name}
                className={`absolute inset-x-0 flex items-center gap-3 border-b border-[rgb(var(--ink)/0.05)] px-4 ${work && PR_RANK[i] === 0 ? 'bg-ember-500/[0.06]' : ''}`}
                style={{ height: PR_ROW, transform: `translateY(${y}px)` }}
              >
                <span className="relative">
                  {ping >= 0 && ping < 900 && (
                    <span className={`absolute left-1/2 top-1/2 h-9 w-9 rounded-full border-2 ${r.fit >= 60 ? 'border-ember-500' : 'border-[rgb(var(--ink)/0.3)]'}`} style={{ transform: `translate(-50%,-50%) scale(${0.6 + (ping / 900) * 1.2})`, opacity: 1 - ping / 900 }} />
                  )}
                  <CompanyLogo name={r.name} className="h-7 w-7 rounded-md" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-[rgb(var(--ink))]">{r.name}</span>
                  <span className="relative block h-4 text-[11px]">
                    <span className="absolute inset-0 truncate text-[rgb(var(--ink)/0.35)]" style={{ opacity: 1 - e }}>
                      No new signal
                    </span>
                    {r.at > 0 && (
                      <span className={`absolute inset-0 flex items-center gap-1 truncate ${r.fit >= 60 ? 'text-[rgb(var(--ink)/0.7)]' : 'text-[rgb(var(--ink)/0.35)] line-through'}`} style={{ opacity: e }}>
                        <Zap size={10} className={r.fit >= 60 ? 'text-ember-500' : ''} /> {r.sig}
                      </span>
                    )}
                  </span>
                </span>
                <FitRing value={r.fit} run={scan} size={34} numberClass="text-[10.5px]" />
                <span className="w-[78px] text-right">
                  {work ? (
                    <span className="ai-pop inline-flex items-center gap-1 rounded-full bg-slate-950 dark:bg-white px-2 py-0.5 text-[10.5px] font-semibold text-pure dark:text-slate-950">
                      <Zap size={10} /> Work now
                    </span>
                  ) : t >= PR_SORT ? (
                    <span className="text-[10.5px] text-[rgb(var(--ink)/0.4)]">{r.fit >= 60 ? 'Watching' : 'Not a fit'}</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
        <div className="border-t border-[rgb(var(--ink)/0.07)] px-4 py-2.5 text-[11.5px] text-[rgb(var(--ink)/0.6)]" style={{ opacity: 0.3 + 0.7 * top }}>
          <span className="font-semibold text-[rgb(var(--ink))]">Why now · Etsy:</span> fit 92 and it just entered a new market.
        </div>
      </Panel>
    </div>
  );
}

const ACT_SOURCES = ['Source 1', 'Source 2', 'Source 3'];
const A_EMAIL = 1700;
const A_PHONE = 2700;
const A_CLICK = 3900;

function SceneAct({ t }: { t: number }) {
  const lane = (at: number) => (t < at - 900 ? 'wait' : t < at ? 'check' : 'done');
  const src = (at: number) => ACT_SOURCES[Math.min(ACT_SOURCES.length - 1, Math.floor(clamp((t - (at - 900)) / 900) * ACT_SOURCES.length))];
  const move = easeInOut((t - 3000) / 800);
  const cOp = ease((t - 2900) / 250) * (1 - ease((t - (A_CLICK + 500)) / 300));
  const open = ease((t - (A_CLICK + 200)) / 450);
  return (
    <div className="relative grid w-full max-w-[600px] grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_200px]">
      <Panel>
        <div className="flex items-center gap-3 border-b border-[rgb(var(--ink)/0.07)] px-4 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[rgb(var(--ink)/0.07)] text-[rgb(var(--ink)/0.6)]">
            <Users size={15} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-semibold text-[rgb(var(--ink))]">Head of Payments</span>
            <span className="flex items-center gap-1 text-[11px] text-[rgb(var(--ink)/0.5)]">
              <CompanyLogo name="Etsy" className="h-3.5 w-3.5 rounded-sm p-0" /> Etsy · matched to Target Profile
            </span>
          </span>
        </div>
        <div className="space-y-2 p-3">
          {[
            { icon: Mail, k: 'Verified work email', v: '•••••@etsy.com', at: A_EMAIL },
            { icon: Phone, k: 'Direct/mobile phone', v: '+1 ••• ••• 4127', at: A_PHONE },
          ].map((l) => {
            const s = lane(l.at);
            const LI = l.icon;
            return (
              <div key={l.k} className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors duration-300 ${s === 'done' ? 'border-emerald-500/40 bg-emerald-500/[0.07]' : 'border-[rgb(var(--ink)/0.08)]'}`}>
                <span className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full ${s === 'done' ? 'bg-emerald-500 text-white' : 'bg-[rgb(var(--ink)/0.06)] text-[rgb(var(--ink)/0.45)]'}`}>
                  {s === 'done' ? <Check size={12} strokeWidth={3} /> : s === 'check' ? <Loader2 size={12} className="animate-spin" /> : <LI size={12} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10.5px] text-[rgb(var(--ink)/0.5)]">{l.k}</span>
                  <span className="block truncate text-[12.5px] font-semibold text-[rgb(var(--ink))]">
                    {s === 'done' ? l.v : <span className="font-normal text-[rgb(var(--ink)/0.4)]">{s === 'check' ? `Checking ${src(l.at)}…` : 'Waiting'}</span>}
                  </span>
                </span>
              </div>
            );
          })}
          <div className="flex justify-end pt-1">
            <span
              className="inline-flex items-center gap-1.5 rounded-lg bg-[rgb(var(--ink))] px-3 py-1.5 text-[11.5px] font-semibold text-[var(--panel)]"
              style={{ transform: `scale(${1 - 0.06 * Math.sin(Math.PI * clamp((t - A_CLICK) / 200))})`, opacity: 0.4 + 0.6 * ease((t - A_PHONE) / 300) }}
            >
              <Zap size={11} /> Open in Account 360
            </span>
          </div>
        </div>
      </Panel>

      <Panel className="bg-[var(--panel2)] p-3.5" style={{ opacity: 0.25 + 0.75 * open, transform: `translateX(${(1 - open) * 14}px)` }}>
        <div className="flex items-center gap-2">
          <CompanyLogo name="Etsy" className="h-6 w-6 rounded-md" />
          <span className="flex-1 text-[12.5px] font-semibold text-[rgb(var(--ink))]">Account 360</span>
          <FitRing value={92} run={open > 0.5} size={30} numberClass="text-[9.5px]" />
        </div>
        <ul className="mt-3 space-y-1.5">
          {['Why it fits', 'What changed', 'Who to reach'].map((x, i) => {
            const on = ease((t - (A_CLICK + 500 + i * 300)) / 300);
            return (
              <li key={x} className="flex items-center gap-2 text-[11.5px] text-[rgb(var(--ink)/0.75)]">
                <span className={`grid h-4 w-4 place-items-center rounded-full ${on > 0.9 ? 'bg-emerald-500 text-white' : 'bg-[rgb(var(--ink)/0.08)] text-transparent'}`}>
                  <Check size={9} strokeWidth={3.4} />
                </span>
                {x}
              </li>
            );
          })}
        </ul>
      </Panel>

      <span aria-hidden="true" className="pointer-events-none absolute z-30" style={{ left: `${lerp(30, 52, move)}%`, top: lerp(250, 158, move), opacity: cOp }}>
        <DemoCursor x={0} y={0} clickAt={A_CLICK} t={t} />
      </span>
    </div>
  );
}

const H_SCENES = [SceneUnderstand, SceneWatch, ScenePrioritize, SceneAct];

export function HowItWorksFilm() {
  const { ref, scene, clock, p, enter, exit, go } = useScenes(H_DURS);
  const Scene = H_SCENES[scene];
  return (
    // Sized to one screen on desktop: heading, film and chapters all visible
    // together below the fixed navbar, vertically centred.
    <Section className="lg:flex lg:min-h-[calc(100svh-72px)] lg:items-center lg:py-8 [&>div]:w-full">
      <style>{STYLES}</style>
      <div id="how-it-works" ref={ref} className="grid scroll-mt-20 grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <Stage
          scene={scene}
          enter={enter}
          exit={exit}
          height="min-h-[400px] lg:h-[min(500px,calc(100svh-180px))] lg:min-h-[380px]"
          label={`${H_CHAPTERS[scene].verb}: ${H_CHAPTERS[scene].title}`}
          note="Illustrative example. Logos belong to their owners; scores and contacts are not real data."
        >
          <Scene t={clock} />
        </Stage>
        <div>
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-[clamp(26px,2.5vw,34px)] font-[300] leading-[1.12] tracking-[-0.015em] text-slate-900 dark:text-white">
            Harvin knows what a good account looks like, <Accent>then watches for the moment it’s ready.</Accent>
          </h2>
          <p className="mt-3 font-display text-[16.5px] leading-[1.5] text-slate-600 dark:text-slate-400">
            It uses the same Company Profile as Data Building, so fit, signals and people all come from one understanding of your business.
          </p>
          <div className="mt-5">
            <Chapters list={H_CHAPTERS} scene={scene} p={p} go={go} compact />
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ═══ SIGNAL TYPES ══════════════════════════════════════════════════════════
 * A deck of signal cards. Each chapter a new card slides up onto the deck
 * while the earlier ones settle back behind it, and the card plays a small
 * animation for its own type: a role change, a new round, roles opening, a
 * new market, a tool added, a headline. The type list beside it tracks the
 * deck and can be clicked. */

const TYPES = [
  { icon: Users, type: 'Leadership change', co: 'Etsy', title: 'A new finance leader joins', when: 'Who joined and in which role', source: 'Company announcement', why: 'New leaders often review vendors' },
  { icon: Banknote, type: 'Funding', co: 'Instacart', title: 'Raises a new round', when: 'Round, amount and date', source: 'Funding database', why: 'Fresh budget for new tools' },
  { icon: Briefcase, type: 'Hiring', co: 'HubSpot', title: 'Hiring across treasury roles', when: 'Which teams are growing', source: 'Careers page', why: 'The team you sell to is growing' },
  { icon: Globe, type: 'Expansion', co: 'eBay', title: 'Enters a new market', when: 'New countries, offices or stores', source: 'News article', why: 'New markets bring new payout needs' },
  { icon: Cpu, type: 'Technology change', co: 'Mailchimp', title: 'Adds a new checkout provider', when: 'Tools added or dropped', source: 'Website technology scan', why: 'Their stack is changing now' },
  { icon: Newspaper, type: 'News', co: 'DoorDash', title: 'Featured in a payments report', when: 'Coverage that gives you a reason', source: 'News article', why: 'A timely opener for outreach' },
];
const S_DURS = TYPES.map(() => 3000);
const CARD_IN = 700;

/** The small, type-specific animation inside each card. */
function TypeVisual({ k, t }: { k: number; t: number }) {
  const at = (ms: number) => ease((t - ms) / 380);
  const row = 'flex items-center gap-2 rounded-lg border border-[rgb(var(--ink)/0.08)] px-2.5 py-1.5 text-[11.5px]';
  if (k === 0) {
    const swap = at(1000);
    return (
      <div className="space-y-1.5">
        <div className={`${row} text-[rgb(var(--ink)/0.5)]`} style={{ opacity: 1 - 0.5 * swap }}>
          <Users size={12} /> <span className={swap > 0.5 ? 'line-through' : ''}>Head of Finance</span>
          <span className="ml-auto text-[10px]">{swap > 0.5 ? 'Left' : 'Current'}</span>
        </div>
        <div className={`${row} border-ember-500/40 bg-ember-500/[0.06] font-semibold text-[rgb(var(--ink))]`} style={{ opacity: swap, transform: `translateY(${(1 - swap) * 8}px)` }}>
          <Users size={12} className="text-ember-500" /> VP Finance <span className="ml-auto rounded bg-slate-950 dark:bg-white px-1.5 text-[9.5px] font-semibold text-pure dark:text-slate-950">Joined</span>
        </div>
      </div>
    );
  }
  if (k === 1) {
    const bar = ease((t - 900) / 1100);
    return (
      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-[20px] font-semibold tracking-[-0.02em] text-[rgb(var(--ink))]" style={{ opacity: at(800) }}>New round</span>
          <span className="rounded bg-emerald-500/15 px-1.5 py-[1px] text-[10px] font-semibold text-emerald-700 dark:text-emerald-300" style={{ opacity: at(1600) }}>Closed</span>
        </div>
        <span className="mt-2 block h-2 overflow-hidden rounded-full bg-[rgb(var(--ink)/0.07)]">
          <span className="block h-full rounded-full bg-ember-500" style={{ width: `${bar * 100}%` }} />
        </span>
        <p className="mt-1.5 text-[10.5px] text-[rgb(var(--ink)/0.45)]">Round · amount · date</p>
      </div>
    );
  }
  if (k === 2) {
    const roles = ['Treasury Analyst', 'Payments Ops Lead', 'FP&A Manager'];
    const n = roles.filter((_, i) => t >= 900 + i * 380).length;
    return (
      <div>
        <p className="text-[11.5px] text-[rgb(var(--ink)/0.55)]">
          <span className="text-[20px] font-semibold tabular-nums text-[rgb(var(--ink))]">{n}</span> open roles in finance
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {roles.map((r, i) => (
            <Appear key={r} at={900 + i * 380} t={t}>
              <span className="rounded-md border border-[rgb(var(--ink)/0.1)] px-1.5 py-0.5 text-[10.5px] text-[rgb(var(--ink)/0.75)]">{r}</span>
            </Appear>
          ))}
        </div>
      </div>
    );
  }
  if (k === 3) {
    const pin = at(1100);
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {['United States', 'United Kingdom', 'Germany'].map((c) => (
          <span key={c} className="rounded-md bg-[rgb(var(--ink)/0.06)] px-2 py-0.5 text-[10.5px] text-[rgb(var(--ink)/0.55)]">{c}</span>
        ))}
        <span className="relative rounded-md border border-ember-500/50 bg-ember-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-ember-700 dark:text-ember-300" style={{ opacity: pin, transform: `scale(${0.7 + 0.3 * pin})` }}>
          {pin > 0.5 && t - 1100 < 1000 && <span className="absolute inset-0 rounded-md border-2 border-ember-500" style={{ transform: `scale(${1 + (t - 1100) / 700})`, opacity: 1 - (t - 1100) / 1000 }} />}
          + UAE · new
        </span>
      </div>
    );
  }
  if (k === 4) {
    const add = at(1000);
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {['CRM', 'Billing', 'Analytics'].map((c) => (
          <span key={c} className="rounded-md border border-[rgb(var(--ink)/0.1)] px-2 py-0.5 text-[10.5px] text-[rgb(var(--ink)/0.6)]">{c}</span>
        ))}
        <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300" style={{ opacity: add, transform: `translateX(${(1 - add) * -10}px)` }}>
          + Checkout provider
        </span>
      </div>
    );
  }
  const head = 'Marketplaces lead the shift to cross-border payouts';
  const typed = head.slice(0, Math.floor(clamp((t - 900) / 1200) * head.length));
  return (
    <div className="space-y-1.5">
      <span className="block h-2 w-3/4 rounded bg-[rgb(var(--ink)/0.07)]" />
      <p className="min-h-[30px] text-[12px] font-semibold leading-snug text-[rgb(var(--ink))]">
        <span className="bg-ember-500/15">{typed}</span>
        {typed.length < head.length && <span className="ml-0.5 inline-block h-3 w-[1.5px] translate-y-[2px] bg-ember-500" />}
      </p>
      <span className="block h-2 w-1/2 rounded bg-[rgb(var(--ink)/0.07)]" />
    </div>
  );
}

function SignalCard({ k, t, live }: { k: number; t: number; live: boolean }) {
  const ty = TYPES[k];
  const TI = ty.icon;
  return (
    <Panel className="w-full">
      <div className="flex items-center gap-2.5 border-b border-[rgb(var(--ink)/0.07)] px-4 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-950 dark:bg-white text-pure dark:text-slate-950">
          <TI size={15} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-semibold text-[rgb(var(--ink))]">{ty.type}</span>
          <span className="block text-[10.5px] text-[rgb(var(--ink)/0.45)]">Signal detected</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
          <span className="relative flex h-2 w-2">
            {live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          just now
        </span>
      </div>
      <div className="px-4 pt-3">
        <p className="flex items-center gap-2 text-[11px] text-[rgb(var(--ink)/0.5)]">
          <CompanyLogo name={ty.co} className="h-4 w-4 rounded-sm p-0" /> {ty.co}
        </p>
        <p className="mt-1 text-[16px] font-semibold tracking-[-0.01em] text-[rgb(var(--ink))]">{ty.title}</p>
      </div>
      <div className="h-[92px] px-4 pt-3">
        <TypeVisual k={k} t={live ? t : 99999} />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[rgb(var(--ink)/0.07)] px-4 py-2.5">
        <span className="truncate text-[10.5px] text-[rgb(var(--ink)/0.45)]">Source · {ty.source}</span>
        <span className="flex-shrink-0 rounded-full bg-[rgb(var(--ink))] px-2 py-0.5 text-[10px] font-semibold text-[var(--panel)]" style={{ opacity: live ? 0.3 + 0.7 * ease((t - 1900) / 400) : 1 }}>
          {ty.why}
        </span>
      </div>
    </Panel>
  );
}

function SignalDeck({ scene, t }: { scene: number; t: number }) {
  const e = easeInOut(t / CARD_IN);
  const n = TYPES.length;
  // current card on top; the two before it sit behind, shifting back as it arrives
  const cards = [2, 1, 0].map((d) => ({ d, k: (scene - d + n) % n }));
  return (
    <div className="relative mx-auto h-[320px] w-full max-w-[420px]">
      {cards.map(({ d, k }) => {
        const depth = d === 0 ? 0 : d - (1 - e); // older cards ease from depth d-1 → d
        const top = d === 0;
        const y = top ? (1 - e) * 36 : -18 * depth;
        const scale = top ? 0.96 + 0.04 * e : 1 - 0.05 * depth;
        const rot = top ? (1 - e) * 5 : 0;
        const opacity = top ? e : Math.max(0, 1 - 0.38 * depth);
        return (
          <div
            key={`${k}-${d}`}
            className="absolute inset-x-0 top-6"
            style={{ transform: `translateY(${y}px) scale(${scale}) rotate(${rot}deg)`, transformOrigin: '50% 0%', opacity, zIndex: 10 - d, filter: top || depth < 0.4 ? undefined : `blur(${Math.min(2, depth)}px)` }}
          >
            <SignalCard k={k} t={t} live={top} />
          </div>
        );
      })}
    </div>
  );
}

export function SignalTypesFilm() {
  const { ref, scene, clock, p, go } = useScenes(S_DURS);
  return (
    <Section>
      <style>{STYLES}</style>
      <div id="signals" ref={ref} className="grid scroll-mt-28 grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div>
          <Eyebrow>Signal types</Eyebrow>
          <Heading>
            20+ signal types, <Accent>watched on every account you choose.</Accent>
          </Heading>
          <Lead>Each signal shows what happened, when it happened and which account it belongs to, so the reason to reach out is already written down.</Lead>

          <div className="mt-8 grid grid-cols-2 gap-2">
            {TYPES.map((ty, i) => {
              const active = i === scene;
              const TI = ty.icon;
              return (
                <button
                  key={ty.type}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active ? 'true' : undefined}
                  className={`relative overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 ${
                    active ? 'border-slate-900/70 bg-white dark:border-white/40 dark:bg-white/[0.05]' : 'border-slate-200/80 bg-sand-50/60 hover:bg-white dark:border-white/[0.07] dark:bg-white/[0.015]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg transition-colors ${active ? 'bg-slate-950 dark:bg-white text-pure dark:text-slate-950' : 'bg-white text-slate-500 dark:bg-white/[0.05] dark:text-slate-400'}`}>
                      <TI size={13} />
                    </span>
                    <span className={`text-[13px] font-semibold transition-colors ${active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-white/50'}`}>{ty.type}</span>
                  </span>
                  <span className={`mt-1 block pl-[38px] text-[11.5px] transition-opacity ${active ? 'text-slate-500 opacity-100 dark:text-slate-400' : 'opacity-0'}`}>{ty.when}</span>
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px]">
                    <span className="block h-full bg-ember-500" style={{ width: `${active ? p * 100 : 0}%` }} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5 text-[13.5px] text-slate-600 dark:text-slate-300">
              <Plus size={15} className="mt-0.5 flex-shrink-0 text-ember-500" />
              <span>
                <span className="font-semibold text-slate-900 dark:text-white">Signals are included on Growth, Agency and Enterprise.</span> Monitoring uses 5 credits per account per month.
              </span>
            </p>
            <TextLink href="/pricing" className="flex-shrink-0 text-[13.5px]">
              See pricing
            </TextLink>
          </div>
        </div>

        <div className="ai-stage relative flex min-h-[420px] items-center justify-center py-2" role="img" aria-label={`A ${TYPES[scene].type.toLowerCase()} signal card lands on the deck for ${TYPES[scene].co}.`}>
          <SignalDeck scene={scene} t={clock} />
          <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-[11px] text-slate-400 dark:text-slate-500">Illustrative example. Logos belong to their owners; signals are examples, not real events.</p>
        </div>
      </div>
    </Section>
  );
}
