'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { CompanyLogo, DemoCursor } from './data-building/shared';
import { HEADING, SUBHEAD } from './ui';

/**
 * "Start with your business" — sits directly under SdrProblem and answers it:
 * the context a database filter can't hold is what Harvin asks for up front.
 *
 * Left: the four things you tell Harvin, as a numbered step list. Right: the
 * Company Profile being filled in by a cursor — it types what you sell, marks
 * which companies converted, picks the roles to reach and the things that
 * decide fit, then saves the profile. One frame clock drives the list and the
 * card, plays only while in view, and under reduced motion each step holds its
 * finished frame. Company logos are real; the example is illustrative.
 */

type Key = 'sell' | 'buys' | 'reach' | 'matters';

const INPUTS: { key: Key; title: string; body: string; dur: number }[] = [
  {
    key: 'sell',
    title: 'What you sell',
    body: 'What your product does, the problems it solves and who needs it.',
    dur: 6400,
  },
  {
    key: 'buys',
    title: 'Who already buys',
    body: 'Add a few customers that converted and companies that didn’t.',
    dur: 5200,
  },
  {
    key: 'reach',
    title: 'Who you want to reach',
    body: 'Tell Harvin the roles, functions and seniority you usually sell to.',
    dur: 4900,
  },
  {
    key: 'matters',
    title: 'What matters when judging fit',
    body: 'Industry, geography, business model, technologies, locations, users or anything else important to your business.',
    dur: 5600,
  },
];

/* ── Example data (real companies, illustrative) ─────────────────────────── */
const SELL_TEXT = 'Cross-border payment infrastructure';
const SELL_TAGS = ['Global payouts', 'FX', 'Lending', 'Payroll', 'Card issuing'];
const SELL_PICKS = ['Global payouts', 'FX'];
const NEED_TEXT = 'Finance teams at global businesses';

const BUYERS: { name: string; converted: boolean }[] = [
  { name: 'Etsy', converted: true },
  { name: 'eBay', converted: true },
  { name: 'DoorDash', converted: true },
  { name: 'Starbucks', converted: false },
  { name: 'Target', converted: false },
];

const ROLES = ['CFO', 'VP Finance', 'Head of Payments', 'Finance Manager', 'Controller', 'Head of Marketing'];
const ROLE_PICKS = ['CFO', 'VP Finance', 'Head of Payments'];
const SENIORITY = ['Any', 'Manager+', 'Head and above', 'VP+'];

const FIT_GROUPS: { label: string; items: string[] }[] = [
  { label: 'Business model', items: ['Pays sellers abroad', 'Industry: Fintech', '50–500 employees'] },
  { label: 'Geography', items: ['10+ countries', 'India, SEA, UAE', 'US only'] },
  { label: 'Technologies', items: ['Uses Stripe', 'Uses Adyen'] },
];
const FIT_PICKS = ['Pays sellers abroad', '10+ countries', 'India, SEA, UAE', 'Uses Stripe'];

/* ── Cursor script: one click target per beat, per step ──────────────────── */
const TYPE_FROM = 750;
const TYPE_MS = 30;
const NEED_FROM = 3750;
const KEYS: { at: number; id: string }[][] = [
  [
    { at: 500, id: 'sell-input' },
    { at: 2250, id: 'sell-Global payouts' },
    { at: 2850, id: 'sell-FX' },
    { at: 3500, id: 'need-input' },
  ],
  BUYERS.map((b, i) => ({ at: 650 + i * 620, id: `buy-${b.name}-${b.converted ? 'y' : 'n'}` })),
  [
    ...ROLE_PICKS.map((r, i) => ({ at: 650 + i * 580, id: `role-${r}` })),
    { at: 2600, id: 'sen-Head and above' },
  ],
  [
    ...FIT_PICKS.map((f, i) => ({ at: 650 + i * 560, id: `fit-${f}` })),
    { at: 3350, id: 'save' },
  ],
];
const SAVE_AT = KEYS[3][KEYS[3].length - 1].at;

const ENTER_MS = 400;
const EXIT_MS = 350;
const MOVE_MS = 520;
const ARRIVE_EARLY = 70;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const x = clamp(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

type Pt = { x: number; y: number };

export default function CompanyProfile() {
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const targets = useRef<Record<string, HTMLElement | null>>({});
  const [pts, setPts] = useState<Record<string, Pt>>({});
  const [{ step, t }, setPos] = useState({ step: 0, t: 0 });
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  const reg = useCallback((id: string) => (el: HTMLElement | null) => {
    targets.current[id] = el;
  }, []);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Measure every click target relative to the card (all four panels are
  // stacked in one grid cell, so every target is always laid out).
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const next: Record<string, Pt> = {};
      for (const [id, el] of Object.entries(targets.current)) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        next[id] = { x: r.left - b.left + Math.min(r.width * 0.5, 40), y: r.top - b.top + r.height * 0.55 };
      }
      setPts(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reduced) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      setPos((p) =>
        p.t + dt >= INPUTS[p.step].dur ? { step: (p.step + 1) % INPUTS.length, t: 0 } : { step: p.step, t: p.t + dt }
      );
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced]);

  const dur = INPUTS[step].dur;
  const clock = reduced ? dur - EXIT_MS - 1 : t;
  const enter = reduced ? 1 : ease(clock / ENTER_MS);
  const exit = reduced ? 0 : ease((clock - (dur - EXIT_MS)) / EXIT_MS);
  const panelOpacity = enter * (1 - exit);

  /** Has the cursor clicked target `id` yet in the current step? */
  const clicked = (id: string) => {
    const k = KEYS[step].find((x) => x.id === id);
    return !!k && clock >= k.at;
  };
  const saved = step === 3 && clock >= SAVE_AT;

  // Cursor path: from the previous step's last target through this step's.
  const keys = KEYS[step];
  const startId = KEYS[(step + KEYS.length - 1) % KEYS.length].slice(-1)[0].id;
  let cursor: Pt | undefined = pts[startId];
  let clickAt = -1000;
  for (let i = 0; i < keys.length; i++) {
    const from = pts[i === 0 ? startId : keys[i - 1].id];
    const to = pts[keys[i].id];
    if (!from || !to) continue;
    const arrive = keys[i].at - ARRIVE_EARLY;
    const move = Math.min(MOVE_MS, arrive - (i === 0 ? 0 : keys[i - 1].at) - 60);
    if (clock < arrive - move) break;
    const k = easeInOut((clock - (arrive - move)) / move);
    cursor = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
    if (clock >= keys[i].at) clickAt = keys[i].at;
  }

  const typeOut = (text: string, from: number) =>
    step === 0 ? Math.max(0, Math.min(text.length, Math.floor((clock - from) / TYPE_MS))) : 0;
  const typed = typeOut(SELL_TEXT, TYPE_FROM);
  const needTyped = typeOut(NEED_TEXT, NEED_FROM);

  return (
    <section
      ref={sectionRef}
      className="border-t border-slate-200 bg-sand-100 px-4 py-16 dark:border-white/[0.06] dark:bg-[#040404] sm:px-6 lg:px-8 lg:py-16 short:py-8"
    >
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* ── Left: what you tell Harvin ─────────────────────────────── */}
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-500">
            Start with your business
          </p>
          <h2 className={`mt-3 ${HEADING} text-slate-900 dark:text-white`}>
            Tell Harvin what a good customer looks like.
          </h2>
          <p className={`mt-4 max-w-[520px] ${SUBHEAD} text-slate-600 dark:text-slate-400`}>
            You already know more about your best customers than any database filter can capture.
            Give Harvin that context once. It uses it every time it finds and researches companies
            for you.
          </p>

          <ol className="mt-8 short:mt-5 border-l border-slate-200 dark:border-white/[0.08]">
            {INPUTS.map((item, i) => {
              const on = i === step;
              return (
                <li key={item.key} className="relative">
                  {/* Rail fills with the step's clock. */}
                  <span aria-hidden="true" className="absolute -left-px top-0 h-full w-[2px] overflow-hidden">
                    <span
                      className="block w-full bg-slate-900 dark:bg-white"
                      style={{ height: `${on ? (clock / dur) * 100 : 0}%` }}
                    />
                  </span>
                  <button
                    type="button"
                    onClick={() => setPos({ step: i, t: 0 })}
                    aria-current={on ? 'step' : undefined}
                    className="group flex w-full items-start gap-4 py-3 short:py-2 pl-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-white/40"
                  >
                    <span
                      className={`mt-[3px] w-6 flex-shrink-0 font-mono text-[12px] font-semibold tabular-nums transition-colors duration-300 ${
                        on ? 'text-ember-500' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[17px] font-semibold tracking-[-0.01em] transition-colors duration-300 ${
                          on
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 group-hover:text-slate-800 dark:text-slate-400 dark:group-hover:text-slate-200'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                          on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                        }`}
                      >
                        <span className="overflow-hidden">
                          <span className="block pt-1.5 text-[14.5px] leading-[1.6] text-slate-600 dark:text-slate-400">
                            {item.body}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 short:mt-5 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
            <p className="text-[17px] font-semibold leading-[1.35] tracking-[-0.015em] text-slate-900 dark:text-white">
              Harvin turns this into your{' '}
              <span className="text-ember-500 dark:text-ember-400">Company Profile.</span>
            </p>
            <p className="mt-1.5 text-[14.5px] leading-[1.6] text-slate-600 dark:text-slate-400">
              From there, it knows what to look for — without asking you to rebuild the same
              filters every time.
            </p>
          </div>
        </div>

        {/* ── Right: the profile being filled in ─────────────────────── */}
        <div>
          <div
            ref={boxRef}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.10)]
                       dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 pb-3 pt-4 sm:px-6">
              <h4 className="text-[19px] font-[500] tracking-[-0.025em] text-slate-900 dark:text-white">Company Profile</h4>
              <span
                className={`inline-flex flex-shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors duration-300 ${
                  saved
                    ? 'bg-ember-50 text-ember-600 dark:bg-ember-500/15 dark:text-ember-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'
                }`}
              >
                {saved && <Check size={12} strokeWidth={3} />}
                {saved ? 'Saved' : 'Draft'}
              </span>
            </div>

            {/* Step progress */}
            <div className="grid grid-cols-4 gap-1.5 px-5 sm:px-6">
              {INPUTS.map((inp, i) => (
                <span key={inp.key} className="h-[3px] overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.07]">
                  <span
                    className="block h-full rounded-full bg-slate-900 dark:bg-white"
                    style={{ width: `${i < step ? 100 : i === step ? (clock / dur) * 100 : 0}%` }}
                  />
                </span>
              ))}
            </div>

            {/* Panels, stacked in one cell so every click target is measurable */}
            <div className="grid px-5 pb-6 pt-5 sm:px-6">
              <Panel on={step === 0} opacity={panelOpacity} n={1} title="What you sell">
                <div
                  ref={reg('sell-input')}
                  className={`flex min-h-[44px] items-center rounded-xl border px-3.5 text-[14.5px] transition-colors duration-200 ${
                    clicked('sell-input')
                      ? 'border-slate-900 ring-4 ring-slate-900/[0.06] dark:border-white/60 dark:ring-white/[0.06]'
                      : 'border-slate-200 dark:border-white/[0.1]'
                  }`}
                >
                  {typed > 0 ? (
                    <span className="font-semibold text-slate-900 dark:text-white">{SELL_TEXT.slice(0, typed)}</span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">Describe your product</span>
                  )}
                  {clicked('sell-input') && !clicked('need-input') && <Caret />}
                </div>
                <SubLabel className="mt-5">What it covers</SubLabel>
                <div className="flex flex-wrap gap-2">
                  {SELL_TAGS.map((tag) => (
                    <Option key={tag} ref={reg(`sell-${tag}`)} on={clicked(`sell-${tag}`)}>
                      {tag}
                    </Option>
                  ))}
                </div>
                <SubLabel className="mt-5">Who needs it</SubLabel>
                <div
                  ref={reg('need-input')}
                  className={`flex min-h-[44px] items-center rounded-xl border px-3.5 text-[14.5px] transition-colors duration-200 ${
                    clicked('need-input')
                      ? 'border-slate-900 ring-4 ring-slate-900/[0.06] dark:border-white/60 dark:ring-white/[0.06]'
                      : 'border-slate-200 dark:border-white/[0.1]'
                  }`}
                >
                  {needTyped > 0 ? (
                    <span className="font-semibold text-slate-900 dark:text-white">{NEED_TEXT.slice(0, needTyped)}</span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">Teams or roles that buy it</span>
                  )}
                  {clicked('need-input') && <Caret />}
                </div>
              </Panel>

              <Panel on={step === 1} opacity={panelOpacity} n={2} title="Who already buys">
                <div className="mb-1.5 grid grid-cols-[1fr_auto_auto] items-center gap-2 text-[11.5px] text-slate-400 dark:text-slate-500">
                  <span>Company</span>
                  <span className="w-[92px] text-center">Converted</span>
                  <span className="w-[92px] text-center">Didn&rsquo;t convert</span>
                </div>
                <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {BUYERS.map((b) => {
                    const yes = clicked(`buy-${b.name}-y`);
                    const no = clicked(`buy-${b.name}-n`);
                    return (
                      <li key={b.name} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 py-[7px]">
                        <span className="flex min-w-0 items-center gap-2.5">
                          <CompanyLogo name={b.name} className="h-7 w-7 rounded-md" />
                          <span
                            className={`truncate text-[14px] font-semibold transition-colors duration-200 ${
                              no
                                ? 'text-slate-400 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-white/25'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {b.name}
                          </span>
                        </span>
                        <Toggle ref={reg(`buy-${b.name}-y`)} on={yes} kind="yes" />
                        <Toggle ref={reg(`buy-${b.name}-n`)} on={no} kind="no" />
                      </li>
                    );
                  })}
                </ul>
              </Panel>

              <Panel on={step === 2} opacity={panelOpacity} n={3} title="Who you want to reach">
                <SubLabel>Roles</SubLabel>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => (
                    <Option key={r} ref={reg(`role-${r}`)} on={clicked(`role-${r}`)}>
                      {r}
                    </Option>
                  ))}
                </div>
                <SubLabel className="mt-5">Seniority</SubLabel>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/[0.05]">
                  {SENIORITY.map((s) => {
                    const on = s === 'Head and above' && clicked(`sen-${s}`);
                    return (
                      <span
                        key={s}
                        ref={s === 'Head and above' ? reg(`sen-${s}`) : undefined}
                        className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200 sm:px-3 ${
                          on
                            ? 'bg-white text-slate-900 shadow-[0_1px_4px_rgba(15,23,42,0.12)] dark:bg-white/[0.12] dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {s}
                      </span>
                    );
                  })}
                </div>
                <p
                  className="mt-3 text-[13px] text-slate-500 dark:text-slate-400"
                  style={{ opacity: ease((clock - KEYS[2][3].at) / 300) }}
                >
                  Finance, head and above
                </p>
              </Panel>

              <Panel on={step === 3} opacity={panelOpacity} n={4} title="What matters">
                {FIT_GROUPS.map((g, gi) => (
                  <div key={g.label} className={gi ? 'mt-4' : ''}>
                    <SubLabel>{g.label}</SubLabel>
                    <div className="flex flex-wrap gap-2">
                      {g.items.map((f) => (
                        <Option key={f} ref={reg(`fit-${f}`)} on={clicked(`fit-${f}`)}>
                          {f}
                        </Option>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="mt-5 flex items-center justify-end gap-3">
                  <span
                    className="text-[12.5px] text-slate-500 dark:text-slate-400"
                    style={{ opacity: ease((clock - SAVE_AT) / 300) }}
                  >
                    Used for every search
                  </span>
                  <span
                    ref={reg('save')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                      saved
                        ? 'bg-slate-100 text-slate-900 dark:bg-white/[0.08] dark:text-white'
                        : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    }`}
                  >
                    {saved && <Check size={13} strokeWidth={3} />}
                    {saved ? 'Saved' : 'Save profile'}
                  </span>
                </div>
              </Panel>
            </div>

            {!reduced && cursor && <DemoCursor x={cursor.x} y={cursor.y} clickAt={clickAt} t={clock} />}
          </div>
          <p className="mt-3 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
            Illustrative example · logos belong to their owners
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Pieces ───────────────────────────────────────────────────────────── */

function Panel({
  on,
  opacity,
  n,
  title,
  children,
}: {
  on: boolean;
  opacity: number;
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden={!on}
      className={`[grid-area:1/1] ${on ? '' : 'pointer-events-none'}`}
      style={{ opacity: on ? opacity : 0 }}
    >
      <p className="mb-3 flex items-center gap-2 text-[12.5px] font-semibold text-slate-500 dark:text-slate-400">
        <span className="font-mono text-[11px] text-ember-500">0{n}</span>
        {title}
      </p>
      {children}
    </div>
  );
}

function Caret() {
  return <span className="ml-px inline-block h-[16px] w-[2px] animate-pulse bg-slate-900 dark:bg-white" />;
}

function SubLabel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`mb-2 text-[11.5px] text-slate-400 dark:text-slate-500 ${className}`}>{children}</p>;
}

function Option({ on, children, ref }: { on: boolean; children: React.ReactNode; ref?: React.Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={ref}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
        on
          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
          : 'border-slate-200 bg-white text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.02] dark:text-slate-300'
      }`}
    >
      <Check size={12} strokeWidth={3} className={`-ml-0.5 transition-opacity duration-200 ${on ? 'opacity-100' : 'opacity-0'}`} />
      {children}
    </span>
  );
}

function Toggle({ on, kind, ref }: { on: boolean; kind: 'yes' | 'no'; ref?: React.Ref<HTMLSpanElement> }) {
  const Icon = kind === 'yes' ? Check : X;
  return (
    <span className="flex w-[92px] justify-center">
      <span
        ref={ref}
        className={`grid h-7 w-7 place-items-center rounded-full border transition-colors duration-200 ${
          on
            ? kind === 'yes'
              ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
              : 'border-slate-300 bg-slate-200 text-slate-600 dark:border-white/20 dark:bg-white/[0.12] dark:text-slate-200'
            : 'border-slate-200 text-slate-300 dark:border-white/[0.1] dark:text-slate-600'
        }`}
      >
        <Icon size={13} strokeWidth={3} />
      </span>
    </span>
  );
}
