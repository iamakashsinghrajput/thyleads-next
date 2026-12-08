'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  FileSpreadsheet,
  Globe,
  Loader2,
  Mail,
  Phone,
  Plus,
  Radar,
  Search,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { useModal } from '@/components/ModalContext';
import { H1, LEAD } from '@/components/type';
import { Accent, Eyebrow, Heading, Lead, Section } from '../ui';
import { CompanyLogo, Count, DemoCursor, FitRing, MicroLabel, Tag, Window } from '../data-building/shared';
import { HowItWorksFilm, ProblemFilm, SignalTypesFilm } from './films';

/*
 * Account Intelligence, built the way the Data Building page is built:
 *
 *  - every product demo is a pure function of a requestAnimationFrame clock
 *    `t` (ms) that loops while the demo is on screen and fades at the seam;
 *  - copy sits beside the demo with a numbered list that lights in step with
 *    the film;
 *  - the same primitives (Window, FitRing, CompanyLogo, Tag, DemoCursor,
 *    Section/Eyebrow/Heading/Accent/Lead), so the two pages read as one.
 *
 * Real company logos with roles only — never people's names. Signals and
 * scores are examples, not real events or data; every demo says so.
 * Reduced motion shows each demo's finished frame.
 */

/* ── Clock ─────────────────────────────────────────────────────────────── */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const c = clamp(v);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/** Loops a clock 0 → dur while the element is on screen; `still` is the frame shown under reduced motion. */
function useFilm(dur: number, still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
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
      setT((v) => (v + dt >= dur ? 0 : v + dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, dur]);

  const clock = reduced ? still : t;
  const seam = reduced ? 1 : ease(clock / 350) * (1 - ease((clock - (dur - 350)) / 350));
  return { ref, clock, seam };
}

/** Cursor placed by % across / px down its relative parent. */
function Pointer({ x, y, clickAt, t, opacity }: { x: number; y: number; clickAt: number; t: number; opacity: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute z-30" style={{ left: `${x}%`, top: y, opacity }}>
      <DemoCursor x={0} y={0} clickAt={clickAt} t={t} />
    </span>
  );
}

/** Numbered row beside a demo — lights while its part of the film plays. */
function Step({ n, on, title, note, kicker }: { n: number; on: boolean; title: string; note?: string; kicker?: string }) {
  return (
    <li className="flex items-start gap-4 border-b border-slate-200 py-4 dark:border-white/[0.08]">
      <span className={`pt-[3px] font-mono text-[12.5px] tabular-nums transition-colors duration-300 ${on ? 'text-ember-500 dark:text-ember-400' : 'text-slate-400 dark:text-white/30'}`}>
        0{n}
      </span>
      <span className="min-w-0 flex-1">
        {kicker && <span className="block text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">{kicker}</span>}
        <span className={`mt-0.5 block text-[17px] font-semibold transition-colors duration-300 ${on ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-white/45'}`}>{title}</span>
        {note && <span className="mt-1 block text-[13.5px] text-slate-500 dark:text-slate-400">{note}</span>}
      </span>
    </li>
  );
}

const Live = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
    </span>
    {children}
  </span>
);

const Foot = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">{children}</p>;

type Icon = typeof Users;

/* ═══ 1 · Hero ═══════════════════════════════════════════════════════════════ */

const JUMP = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#fit-and-signals', label: 'Company Fit + Signals' },
  { href: '#signals', label: 'Signal types' },
  { href: '#account-360', label: 'Account 360' },
  { href: '#contacts', label: 'Decision-makers' },
  { href: '#faq', label: 'FAQs' },
];

const HERO_STATS = [
  { v: '20+', l: 'signal types' },
  { v: '30+', l: 'contact-data sources' },
  { v: '650M+', l: 'B2B profiles' },
];

/* Watchlist: example signals land; a high-fit account with a fresh signal rises to the top. */
const WL = [
  { name: 'Etsy', fit: 92 },
  { name: 'HubSpot', fit: 84 },
  { name: 'Instacart', fit: 79 },
  { name: 'Mailchimp', fit: 71 },
  { name: 'Ford', fit: 24 },
];
const WL_SIG: Record<string, { at: number; type: string; title: string; icon: Icon }> = {
  Instacart: { at: 1400, type: 'Hiring', title: 'Hiring across finance roles', icon: Briefcase },
  Ford: { at: 3000, type: 'Leadership change', title: 'A new finance leader joins', icon: Users },
  Etsy: { at: 4500, type: 'Expansion', title: 'Enters a new market', icon: Globe },
  HubSpot: { at: 6000, type: 'Leadership change', title: 'A new finance leader joins', icon: Users },
};
const WL_DUR = 10000;
const WL_ROW = 54;

function Watchlist({ t }: { t: number }) {
  const state = WL.map((a) => {
    const s = WL_SIG[a.name];
    const arrived = !!s && t >= s.at;
    const work = arrived && a.fit >= 60;
    return { ...a, s, arrived, work };
  });
  const order = [...state]
    .sort((x, y) => (x.work === y.work ? (x.work ? y.s!.at - x.s!.at : y.fit - x.fit) : x.work ? -1 : 1))
    .map((a) => a.name);
  const workNow = state.filter((a) => a.work).length;

  return (
    <Window title="Account Intelligence · Watchlist" right={<Live>Monitoring 1,284 accounts</Live>}>
      <div className="relative" style={{ height: WL.length * WL_ROW }}>
        {state.map((a, i) => {
          const y = order.indexOf(a.name) * WL_ROW;
          const drop = ease((t - 150 - i * 110) / 450);
          const e = a.s ? ease((t - a.s.at) / 420) : 0;
          const ping = a.s ? t - a.s.at : -1;
          const SIcon = a.s?.icon;
          return (
            <div
              key={a.name}
              className={`absolute inset-x-0 flex items-center gap-3 border-b border-slate-100 px-4 transition-[transform,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/[0.05] ${a.work ? 'bg-ember-500/[0.04]' : ''}`}
              style={{ height: WL_ROW, transform: `translateY(${y}px)`, opacity: drop }}
            >
              <span className="relative">
                {ping >= 0 && ping < 900 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 h-9 w-9 rounded-full border-2 border-ember-500"
                    style={{ transform: `translate(-50%, -50%) scale(${0.6 + (ping / 900) * 1.3})`, opacity: 1 - ping / 900 }}
                  />
                )}
                <CompanyLogo name={a.name} className="h-8 w-8 rounded-lg" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold text-slate-900 dark:text-white">{a.name}</span>
                <span className="relative mt-0.5 block h-4 text-[11.5px]">
                  <span className="absolute inset-0 truncate text-slate-400 dark:text-slate-500" style={{ opacity: 1 - e }}>No new signal</span>
                  {a.s && SIcon && (
                    <span className="absolute inset-0 flex items-center gap-1 truncate text-slate-600 dark:text-slate-300" style={{ opacity: e, transform: `translateX(${(1 - e) * -8}px)` }}>
                      <SIcon size={11} className={a.fit >= 60 ? 'text-ember-500' : 'text-slate-400'} />
                      {a.s.title}
                    </span>
                  )}
                </span>
              </span>
              <FitRing value={a.fit} run={drop > 0.5} size={34} numberClass="text-[10.5px]" />
              <span className="w-[92px] text-right">
                {a.work ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-950 dark:bg-white px-2.5 py-1 text-[11px] font-semibold text-pure dark:text-slate-950" style={{ opacity: e }}>
                    <Zap size={11} /> Work now
                  </span>
                ) : a.fit >= 60 ? (
                  <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">Watching</span>
                ) : (
                  <span className="text-[11px] text-slate-400">{a.arrived ? 'Poor fit' : 'Not a fit'}</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 border-t border-slate-200 px-4 py-2.5 text-[12px] text-slate-600 dark:border-white/[0.06] dark:text-slate-300">
        <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
        <span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {workNow} {workNow === 1 ? 'account' : 'accounts'} to work now
          </span>{' '}
          · high fit and a fresh signal
        </span>
      </div>
    </Window>
  );
}

function Hero() {
  const { openModal } = useModal();
  const [ready, setReady] = useState(false);
  const { ref, clock, seam } = useFilm(WL_DUR, 7600);

  useEffect(() => {
    const id = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(id);
  }, []);
  const enter = () => `transition-all duration-700 ${ready ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`;

  return (
    <section className="relative isolate overflow-hidden border-b border-slate-200 bg-sand-100 text-slate-900 dark:border-white/[0.06] dark:bg-[#040404] dark:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgb(var(--ember-500)/0.07),transparent_45%),radial-gradient(circle_at_78%_55%,rgb(var(--ember-500)/0.05),transparent_50%)] dark:bg-[radial-gradient(circle_at_18%_24%,rgb(var(--ember-500)/0.16),transparent_45%),radial-gradient(circle_at_78%_55%,rgb(var(--ember-500)/0.10),transparent_50%)]"
      />
      <div className="relative z-10 mx-auto max-w-[1340px] px-6 pt-36 lg:pt-40">
        <div className="grid grid-cols-1 items-center gap-12 pb-14 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:pb-20">
          <div className="text-left">
            <p className={`mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-ember-500 dark:text-ember-400 ${enter()}`}>Harvin Account Intelligence</p>
            <h1 className={`${H1} text-slate-900 dark:text-white`}>
              <span className={`inline-block delay-[150ms] ${enter()}`}>Know which accounts to work,</span>{' '}
              <span className={`inline-block text-ember-500 delay-[300ms] dark:text-ember-400 ${enter()}`}>and why now.</span>
            </h1>
            <p className={`${LEAD} mt-5 max-w-[560px] text-slate-600 delay-[500ms] dark:text-white/70 ${enter()}`}>
              Harvin keeps watching the companies you care about, combines Company Fit with live signals, and puts the people and context your team needs in one
              account view.
            </p>
            <div className={`mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 delay-[650ms] ${enter()}`}>
              <button
                type="button"
                onClick={() => openModal('talk-to-sales')}
                className="group inline-flex items-center gap-2 rounded-full bg-slate-950 dark:bg-white px-6 py-3.5 text-[14.5px] font-semibold text-pure dark:text-slate-950 shadow-[0_4px_14px_rgba(13,13,12,0.45)] transition-colors hover:bg-slate-800 dark:hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-400 focus-visible:ring-offset-2"
              >
                See Harvin on your accounts
                <ArrowRight size={16} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how-it-works"
                className="text-[14.5px] font-semibold text-slate-900 underline decoration-slate-300 decoration-2 underline-offset-[6px] transition-colors hover:decoration-ember-500 dark:text-white dark:decoration-white/25 dark:hover:decoration-ember-400"
              >
                How it works
              </a>
            </div>
            <dl className={`mt-12 grid w-full max-w-[460px] grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 pt-5 delay-[800ms] dark:divide-white/10 dark:border-white/10 ${enter()}`}>
              {HERO_STATS.map((s, i) => (
                <div key={s.l} className={i === 0 ? 'pr-4' : 'px-4'}>
                  <dt className="sr-only">{s.l}</dt>
                  <dd className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-slate-900 dark:text-white">{s.v}</dd>
                  <dd className="mt-1.5 text-[12.5px] text-slate-500 dark:text-white/50">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div ref={ref} className={`transition-all delay-[600ms] duration-[900ms] ${ready ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <div style={{ opacity: seam }} role="img" aria-label="A watchlist of accounts: as example signals arrive, high-fit accounts with a fresh signal move to the top as Work now; a signal on a poor-fit company does not.">
              <Watchlist t={clock} />
            </div>
            <Foot>Illustrative example. Logos belong to their owners; signals and scores are examples, not real data.</Foot>
          </div>
        </div>

        <nav aria-label="On this page" className="border-t border-slate-200 py-5 dark:border-white/10">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-white/40">Jump to</li>
            {JUMP.map((j) => (
              <li key={j.href}>
                <a href={j.href} className="text-[13.5px] font-medium text-slate-600 transition-colors hover:text-ember-500 dark:text-white/70 dark:hover:text-ember-400">
                  {j.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

/* ═══ 2–3 · The problem, How it works: see ./films.tsx ═════════════════════ */

/* ═══ 4 · Company Fit + Signals ═════════════════════════════════════════════ */

const FS_ROWS = [
  { name: 'Etsy', fit: 92, at: 5400, title: 'A new finance leader joins', icon: Users },
  { name: 'HubSpot', fit: 84, at: 0, title: '', icon: Users },
  { name: 'Instacart', fit: 79, at: 3000, title: 'Hiring across finance roles', icon: Briefcase },
  { name: 'Mailchimp', fit: 71, at: 6800, title: 'Enters a new market', icon: Globe },
  { name: 'Ford', fit: 24, at: 4200, title: 'A new finance leader joins', icon: Users },
];
const FS_DUR = 10500;
const FS_SIG = 2600; // signals phase begins
const FS_ROW = 50;

function FitBoard({ t }: { t: number }) {
  const rows = FS_ROWS.map((r) => {
    const arrived = r.at > 0 && t >= r.at;
    const fits = r.fit >= 60;
    return { ...r, arrived, fits, pr: fits && arrived ? 0 : fits ? 1 : 2 };
  });
  const order = [...rows].sort((a, b) => a.pr - b.pr || (a.pr === 0 ? b.at - a.at : b.fit - a.fit)).map((r) => r.name);

  return (
    <Window title="Watchlist · Cross-border payments" right={<Live>{t < FS_SIG ? 'Scoring fit' : 'Watching for signals'}</Live>}>
      <div className="grid grid-cols-[1.3fr_1fr_1.6fr_auto] gap-3 border-b border-slate-200 px-4 py-2 dark:border-white/[0.06]">
        <MicroLabel>Company</MicroLabel>
        <MicroLabel>Company Fit</MicroLabel>
        <MicroLabel>Latest signal</MicroLabel>
        <MicroLabel className="w-[90px] text-right">Priority</MicroLabel>
      </div>
      <div className="relative" style={{ height: rows.length * FS_ROW }}>
        {rows.map((r, i) => {
          const bar = ease((t - 300 - i * 220) / 700);
          const e = r.at > 0 ? ease((t - r.at) / 420) : 0;
          const ping = r.at > 0 ? t - r.at : -1;
          const RI = r.icon;
          return (
            <div
              key={r.name}
              className={`absolute inset-x-0 grid grid-cols-[1.3fr_1fr_1.6fr_auto] items-center gap-3 border-b border-slate-100 px-4 text-[12.5px] transition-[transform,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/[0.05] ${r.pr === 0 ? 'bg-ember-500/[0.04]' : ''}`}
              style={{ height: FS_ROW, transform: `translateY(${order.indexOf(r.name) * FS_ROW}px)` }}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="relative">
                  {ping >= 0 && ping < 900 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-1/2 top-1/2 h-8 w-8 rounded-full border-2 ${r.fits ? 'border-ember-500' : 'border-slate-400'}`}
                      style={{ transform: `translate(-50%, -50%) scale(${0.6 + (ping / 900) * 1.2})`, opacity: 1 - ping / 900 }}
                    />
                  )}
                  <CompanyLogo name={r.name} className="h-6 w-6 rounded-md" />
                </span>
                <span className="truncate font-semibold text-slate-900 dark:text-white">{r.name}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                  <span className={`block h-full rounded-full ${r.fits ? 'bg-slate-700 dark:bg-slate-200' : 'bg-slate-300 dark:bg-white/25'}`} style={{ width: `${r.fit * bar}%` }} />
                </span>
                <span className={`tabular-nums ${r.fits ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-400'}`}>{Math.round(r.fit * bar)}</span>
              </span>
              <span className="relative h-4 min-w-0">
                <span className="absolute inset-0 truncate text-slate-400 dark:text-slate-500" style={{ opacity: 1 - e }}>
                  {t < FS_SIG ? '—' : 'No new signal'}
                </span>
                {r.at > 0 && (
                  <span
                    className={`absolute inset-0 flex items-center gap-1 truncate ${r.fits ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 line-through'}`}
                    style={{ opacity: e, transform: `translateX(${(1 - e) * -8}px)` }}
                  >
                    <RI size={11} className={r.fits ? 'text-ember-500' : ''} /> {r.title}
                  </span>
                )}
              </span>
              <span className="w-[90px] text-right">
                {t < FS_SIG + 200 ? (
                  <span className="text-[11px] text-slate-300 dark:text-white/20">…</span>
                ) : r.pr === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-950 dark:bg-white px-2 py-0.5 text-[11px] font-semibold text-pure dark:text-slate-950">
                    <Zap size={10} /> Work now
                  </span>
                ) : r.pr === 1 ? (
                  <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">Keep watching</span>
                ) : (
                  <span className="text-[11px] text-slate-400">Not a fit</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 border-t border-slate-200 px-4 py-2.5 text-[12px] text-slate-600 dark:border-white/[0.06] dark:text-slate-300">
        <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
        Ford has a signal, but a strong signal doesn’t make a poor-fit company a good target.
      </div>
    </Window>
  );
}

function FitAndSignals() {
  const { ref, clock, seam } = useFilm(FS_DUR, 8200);
  const sigPhase = clock >= FS_SIG;
  return (
    <Section>
      <div ref={ref} id="fit-and-signals" className="grid scroll-mt-28 grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="order-2 lg:order-1">
          <div style={{ opacity: seam }} role="img" aria-label="A watchlist first scored by Company Fit; as example signals arrive, high-fit accounts with a signal move to Work now while a poor-fit account with a signal stays Not a fit.">
            <FitBoard t={clock} />
          </div>
          <Foot>Illustrative example. Logos belong to their owners; signals and scores are examples, not real data.</Foot>
        </div>
        <div className="order-1 lg:order-2">
          <Eyebrow>Company Fit + Signals</Eyebrow>
          <Heading>
            Fit tells you who. <Accent>Signals tell you when.</Accent>
          </Heading>
          <Lead>Harvin answers the two questions separately, so a loud signal never hides a poor fit and a great fit never waits for someone to notice it.</Lead>
          <ol className="mt-8 border-t border-slate-200 dark:border-white/[0.08]">
            <Step n={1} on={!sigPhase} kicker="Company Fit" title="Should we sell to them?" note="Based on what you sell and which companies converted. A high-fit company may not have a signal today." />
            <Step n={2} on={sigPhase} kicker="Signals" title="Is there a reason to act now?" note="20+ signal types monitored. Harvin keeps watching." />
          </ol>
        </div>
      </div>
    </Section>
  );
}

/* ═══ 5 · Signal types: see ./films.tsx ════════════════════════════════════ */

/* ═══ 6 · Illustrative example (dark band) ══════════════════════════════════ */

const EX_SIGS = [
  { icon: Users, title: 'A new finance leader joins', meta: '4 days ago', at: 2600 },
  { icon: Globe, title: 'Enters a new market', meta: '11 days ago', at: 3400 },
  { icon: Briefcase, title: 'Hiring across treasury roles', meta: '2 weeks ago', at: 4200 },
];
const EX_NOW = 5400;
const EX_DUR = 9000;

function ExampleFilm({ t }: { t: number }) {
  const head = clamp(t / EX_NOW);
  const now = ease((t - EX_NOW) / 500);
  const stage = t < 2200 ? 0 : t < EX_NOW ? 1 : 2;
  const card = (on: boolean) => `rounded-2xl border p-6 transition-all duration-500 ${on ? 'border-white/25 bg-white/[0.06]' : 'border-white/[0.08] bg-white/[0.02] opacity-55'}`;
  return (
    <div>
      <div className="relative mt-10 h-1.5 rounded-full bg-white/10">
        <div className="absolute inset-y-0 left-0 rounded-full bg-ember-500" style={{ width: `${head * 100}%` }} />
        {['Last month', 'This week', 'Work now'].map((l, i) => (
          <span key={l} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${i * 50}%` }}>
            <span className={`block h-3.5 w-3.5 rounded-full border-2 transition-colors ${stage >= i ? 'border-ember-500 bg-ember-500' : 'border-white/25 bg-[#0F0E0C]'}`} />
            <span className={`absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap text-[12px] ${stage === i ? 'text-white' : 'text-white/45'}`}>{l}</span>
          </span>
        ))}
      </div>

      <div className="mt-14 grid gap-4 lg:grid-cols-[0.85fr_1.25fr_0.9fr]">
        <div className={card(stage === 0)}>
          <p className="flex items-center gap-2 text-[13px] text-white/50">
            <CompanyLogo name="Etsy" className="h-5 w-5 rounded" /> Last month
          </p>
          <dl className="mt-4 divide-y divide-white/10 text-[14px]">
            {[
              { k: 'Company Fit', v: '92 · Strong fit' },
              { k: 'Signals', v: 'None', muted: true },
              { k: 'Priority', v: 'Keep watching' },
            ].map((r) => (
              <div key={r.k} className="flex justify-between py-2.5">
                <dt className="text-white/50">{r.k}</dt>
                <dd className={r.muted ? 'text-white/50' : 'font-semibold text-white'}>{r.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[13.5px] text-white/55">Right company. No reason to call yet.</p>
        </div>

        <div className={card(stage === 1)}>
          <div className="flex items-center justify-between">
            <p className="text-[13px] text-white/50">This week · signals</p>
            <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[11.5px] tabular-nums text-white/70">{EX_SIGS.filter((s) => t >= s.at).length} new</span>
          </div>
          <ul className="mt-4 space-y-2">
            {EX_SIGS.map((s) => {
              const e = ease((t - s.at) / 420);
              const SI = s.icon;
              return (
                <li
                  key={s.title}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[14px]"
                  style={{ opacity: e, transform: `translateY(${(1 - e) * -10}px)` }}
                >
                  <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg bg-ember-500/20 text-ember-400">
                    <SI size={13} />
                  </span>
                  <span className="flex-1 text-white">{s.title}</span>
                  <span className="hidden text-[12px] text-white/45 sm:block">{s.meta}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 border-t border-white/10 pt-4 text-[13.5px] text-white/55">A new finance leader and a new market: a clear reason to reach out.</p>
        </div>

        <div
          className={`flex flex-col items-start rounded-2xl border p-6 transition-all duration-500 ${stage === 2 ? 'border-ember-500 bg-[#1A120D] shadow-[0_20px_60px_rgb(var(--ember-500)/0.25)]' : 'border-white/[0.08] bg-white/[0.02] opacity-55'}`}
        >
          <p className="text-[13px] text-white/50">Priority</p>
          <div className="relative my-4 grid place-items-center">
            <FitRing value={92} run={stage === 2} size={96} stroke={7} label={false} />
            <span className="absolute text-[24px] font-semibold tabular-nums text-white">
              <Count to={92} run={stage === 2} />
            </span>
          </div>
          <p className="mt-auto text-[22px] font-semibold text-white" style={{ opacity: 0.45 + 0.55 * now }}>
            Work now
          </p>
          <p className="mt-1 text-[13.5px] text-white/65">Head of Payments · email and phone verified</p>
        </div>
      </div>
    </div>
  );
}

function Example() {
  const { ref, clock, seam } = useFilm(EX_DUR, EX_DUR - 600);
  return (
    <section className="border-t border-slate-200 bg-sand-100 px-4 py-16 dark:border-white/[0.06] dark:bg-[#040404] sm:px-6 lg:px-8">
      <div ref={ref} className="mx-auto max-w-[1240px] overflow-hidden rounded-[28px] bg-[#0F0E0C] px-6 py-14 text-white shadow-[0_24px_60px_rgba(15,23,42,0.18)] sm:px-10 lg:px-14 lg:py-16">
        <div className="relative">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ember-500/20 blur-[90px]" />
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-400">Illustrative example</p>
          <h2 className="mt-3 max-w-[860px] font-display text-[clamp(30px,3.3vw,44px)] font-[300] leading-[1.08] tracking-[-0.015em] text-white">
            A quiet account can become <span className="text-ember-400">the right account overnight.</span>
          </h2>
          <div style={{ opacity: seam }} role="img" aria-label="Last month Etsy fit well but had no signals; this week three signals arrive; Harvin moves it to Work now with a verified Head of Payments.">
            <ExampleFilm t={clock} />
          </div>
          <p className="mt-4 text-[11px] text-white/35">Illustrative example. Logo belongs to its owner; signals are examples, not real events.</p>
        </div>
      </div>
    </section>
  );
}

/* ═══ 7 · Account 360 ═══════════════════════════════════════════════════════ */

const A_DUR = 9600;
const A_REASONS = ['Marketplace with cross-border sellers', 'Recurring foreign-currency payouts', 'Matches companies that converted'];
const A_SIGS = [
  { icon: Users, t: 'A new finance leader joins', m: 'Leadership · 4 days ago' },
  { icon: Globe, t: 'Enters a new market', m: 'Expansion · 11 days ago' },
  { icon: Briefcase, t: 'Hiring across treasury roles', m: 'Hiring · 2 weeks ago' },
];
const A_FIELDS = [
  { k: 'Category', v: 'Online marketplace' },
  { k: 'HQ', v: 'Brooklyn, NY' },
  { k: 'Business model', v: 'Two-sided marketplace' },
  { k: 'Sells to', v: 'Consumers' },
];
const A_PEOPLE = [
  { r: 'Head of Payments', ready: true },
  { r: 'VP Finance', ready: true },
  { r: 'CFO', ready: false },
];
const A_DONE = [1800, 3600, 6200]; // why it fits · what changed · who to reach

function Panel({ label, children, on }: { label: string; children: React.ReactNode; on: boolean }) {
  return (
    <div className={`rounded-xl border p-3.5 transition-colors duration-500 ${on ? 'border-ember-500/40 bg-ember-500/[0.03]' : 'border-slate-200 dark:border-white/[0.08]'}`}>
      <MicroLabel>{label}</MicroLabel>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

function Account360Demo({ t }: { t: number }) {
  const head = ease((t - 100) / 450);
  const focus = t < A_DONE[0] ? 0 : t < A_DONE[1] ? 1 : t < 5000 ? 2 : 3;
  return (
    <Window title="Account 360 · Etsy" right={<Tag tone="ember">{t >= A_DONE[1] ? '3 new signals' : 'Researching…'}</Tag>}>
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/[0.06]" style={{ opacity: head }}>
        <CompanyLogo name="Etsy" className="h-10 w-10 rounded-lg" />
        <div className="flex-1">
          <p className="text-[15px] font-semibold text-slate-900 dark:text-white">Etsy</p>
          <p className="text-[12px] text-slate-500 dark:text-slate-400">etsy.com · Online marketplace</p>
        </div>
        <FitRing value={92} run={t > 400} size={44} numberClass="text-[12px]" />
      </div>
      <div className="grid gap-2.5 p-3 sm:grid-cols-2">
        <Panel label="Why it fits" on={focus === 0}>
          <ul className="space-y-1.5">
            {A_REASONS.map((r, i) => {
              const e = ease((t - 600 - i * 350) / 350);
              return (
                <li key={r} className="flex items-center gap-2 text-[12px] text-slate-700 dark:text-slate-300" style={{ opacity: 0.25 + 0.75 * e }}>
                  <span className={`grid h-4 w-4 flex-shrink-0 place-items-center rounded-full ${e > 0.9 ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-white/10'}`}>
                    <Check size={9} strokeWidth={3.5} />
                  </span>
                  {r}
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel label="What changed" on={focus === 1}>
          <ul className="space-y-1.5">
            {A_SIGS.map((s, i) => {
              const e = ease((t - 2200 - i * 420) / 380);
              const SI = s.icon;
              return (
                <li key={s.t} className="flex items-center gap-2" style={{ opacity: e, transform: `translateY(${(1 - e) * -6}px)` }}>
                  <span className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-md bg-ember-500/10 text-ember-500">
                    <SI size={12} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] font-semibold text-slate-900 dark:text-white">{s.t}</span>
                    <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{s.m}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel label="Researched fields" on={focus === 2}>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11.5px]">
            {A_FIELDS.map((f, i) => {
              const done = t >= 3900 + i * 280;
              return (
                <div key={f.k}>
                  <dt className="text-slate-500 dark:text-slate-400">{f.k}</dt>
                  <dd className="h-4 font-semibold text-slate-900 dark:text-white">
                    {done ? f.v : <span className="mt-1 block h-2.5 w-16 animate-pulse rounded bg-slate-200 dark:bg-white/10" />}
                  </dd>
                </div>
              );
            })}
          </dl>
        </Panel>
        <Panel label="Who to reach" on={focus === 3}>
          <ul className="space-y-1.5">
            {A_PEOPLE.map((p, i) => {
              const e = ease((t - 5200 - i * 380) / 350);
              return (
                <li key={p.r} className="flex items-center gap-2" style={{ opacity: e }}>
                  <span className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
                    <Users size={11} />
                  </span>
                  <span className="flex-1 text-[12px] font-semibold text-slate-900 dark:text-white">{p.r}</span>
                  {p.ready ? (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <Mail size={11} />
                      <Phone size={11} />
                      <Check size={11} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="text-[10.5px] text-slate-400">Reveal</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </Window>
  );
}

function Account360() {
  const { ref, clock, seam } = useFilm(A_DUR, A_DUR - 600);
  const pts = [
    { k: 'Why it fits', v: 'Company Fit, with the reasons behind the score' },
    { k: 'What changed', v: 'Recent signals, newest first' },
    { k: 'Who to reach', v: 'Decision-makers with verified email and phone' },
  ];
  const on = clock < A_DONE[0] ? 0 : clock < A_DONE[1] ? 1 : 2;
  return (
    <Section>
      <div ref={ref} id="account-360" className="grid scroll-mt-28 grid-cols-1 items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <Eyebrow>Account 360</Eyebrow>
          <Heading>
            Everything about an account, <Accent>in one view.</Accent>
          </Heading>
          <Lead>Instead of rebuilding the story from six tabs, your team opens one account and sees why it fits, what changed and who to reach.</Lead>
          <ol className="mt-8 border-t border-slate-200 dark:border-white/[0.08]">
            {pts.map((p, i) => (
              <Step key={p.k} n={i + 1} on={on === i} title={p.k} note={p.v} />
            ))}
          </ol>
          <p className="mt-6 flex items-center gap-2.5 text-[15px] font-semibold text-slate-900 dark:text-white">
            <Zap size={16} className="text-ember-500" /> Everyone on your team sees the same account story.
          </p>
        </div>
        <div>
          <div style={{ opacity: seam }} role="img" aria-label="Account 360 for Etsy builds up: why it fits, recent signals, researched company fields, and decision-makers with verified email and phone.">
            <Account360Demo t={clock} />
          </div>
          <Foot>Illustrative example. Logo belongs to its owner; roles only, signals are examples.</Foot>
        </div>
      </div>
    </Section>
  );
}

/* ═══ 8 · Decision-makers ═══════════════════════════════════════════════════ */

const ROLES = [
  { role: 'CFO', matched: true },
  { role: 'VP Finance', matched: true },
  { role: 'Head of Finance', matched: false },
  { role: 'Head of Payments', matched: true },
  { role: 'Treasury Director', matched: false },
];
const D_CLICK = 1000;
const D_ROLE0 = 1500;
const D_ROLE = 620;
const D_MATCHED = D_ROLE0 + ROLES.length * D_ROLE;
const D_EMAIL = D_MATCHED + 900;
const D_PHONE = D_EMAIL + 900;
const D_DUR = D_PHONE + 2600;
const D_SOURCES = ['Source 1', 'Source 2', 'Source 3', 'Source 4'];
const D_ROW = 40;

function RolesDemo({ t }: { t: number }) {
  const started = t >= D_CLICK;
  const idx = clamp((t - D_ROLE0) / (ROLES.length * D_ROLE)) * ROLES.length;
  const move = easeInOut((t - 150) / 700);
  const cx = 55 + (86 - 55) * move;
  const cy = 280 + (26 - 280) * move;
  const cOp = ease((t - 100) / 250) * (1 - ease((t - (D_CLICK + 500)) / 300));
  const lane = (at: number) => (t < at - 700 ? 'wait' : t < at ? 'check' : 'done');
  const src = (at: number) => D_SOURCES[Math.min(D_SOURCES.length - 1, Math.floor(clamp((t - (at - 700)) / 700) * D_SOURCES.length))];

  return (
    <Window title="Find decision-makers · Etsy" right={<Tag>Target Profile</Tag>}>
      <div className="relative grid gap-3 p-4 sm:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="flex items-center justify-between">
            <MicroLabel>Roles, in your priority order</MicroLabel>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${t >= D_MATCHED ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : started ? 'bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300' : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'}`}
              style={{ transform: `scale(${1 - 0.06 * Math.sin(Math.PI * clamp((t - D_CLICK) / 200))})` }}
            >
              {t >= D_MATCHED ? <ShieldCheck size={12} /> : started ? <Loader2 size={12} className="animate-spin" /> : <Search size={12} />}
              {t >= D_MATCHED ? '3 matched' : started ? 'Matching…' : 'Find people'}
            </span>
          </div>
          <div className="relative mt-3 pl-5">
            <span aria-hidden="true" className="absolute bottom-5 left-[7px] top-5 w-[2px] rounded-full bg-slate-200 dark:bg-white/[0.08]" />
            <span aria-hidden="true" className="absolute left-[7px] top-5 w-[2px] rounded-full bg-emerald-500" style={{ height: started ? Math.min(idx, ROLES.length - 1) * (D_ROW + 6) : 0 }} />
            <ol className="space-y-1.5">
              {ROLES.map((r, i) => {
                const at = D_ROLE0 + i * D_ROLE;
                const st = !started || t < at ? 'queued' : t < at + D_ROLE * 0.7 ? 'checking' : r.matched ? 'hit' : 'miss';
                return (
                  <li
                    key={r.role}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 text-[12.5px] transition-all duration-300 ${
                      st === 'hit'
                        ? 'border-emerald-500/50 bg-emerald-500/[0.08] font-semibold text-slate-900 dark:text-white'
                        : st === 'checking'
                          ? 'border-slate-400 text-slate-900 dark:border-white/40 dark:text-white'
                          : st === 'miss'
                            ? 'border-dashed border-slate-200 text-slate-400 dark:border-white/[0.07]'
                            : 'border-slate-200 text-slate-600 dark:border-white/[0.07] dark:text-slate-300'
                    }`}
                    style={{ height: D_ROW }}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[10.5px] text-slate-400">{i + 1}</span>
                      {r.role}
                    </span>
                    <span className="text-[11px]">
                      {st === 'hit' && <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><Check size={11} strokeWidth={3} /> Matched</span>}
                      {st === 'miss' && <span className="text-slate-400">No match</span>}
                      {st === 'checking' && <Loader2 size={12} className="animate-spin text-slate-500" />}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-3.5 dark:border-white/[0.08]" style={{ opacity: 0.35 + 0.65 * ease((t - D_MATCHED) / 400) }}>
          <MicroLabel>Contact ready</MicroLabel>
          <div className="mt-3 flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
              <Users size={15} />
            </span>
            <span>
              <span className="block text-[14px] font-semibold text-slate-900 dark:text-white">CFO</span>
              <span className="flex items-center gap-1 text-[11.5px] text-slate-500 dark:text-slate-400">
                <CompanyLogo name="Etsy" className="h-3.5 w-3.5 rounded-sm p-0" /> Etsy
              </span>
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {[
              { icon: Mail, k: 'Verified work email', v: '•••••@etsy.com', at: D_EMAIL },
              { icon: Phone, k: 'Direct/mobile phone', v: '+1 ••• ••• 4127', at: D_PHONE },
            ].map((l) => {
              const s = lane(l.at);
              const LI = l.icon;
              return (
                <div key={l.k} className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors duration-300 ${s === 'done' ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-slate-200 dark:border-white/[0.08]'}`}>
                  <span className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full ${s === 'done' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 dark:bg-white/[0.06]'}`}>
                    {s === 'done' ? <Check size={12} strokeWidth={3} /> : <LI size={12} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{l.k}</span>
                    <span className="block truncate text-[12.5px] font-semibold text-slate-900 dark:text-white">
                      {s === 'done' ? l.v : s === 'check' ? <span className="font-normal text-slate-400">Checking {src(l.at)}…</span> : <span className="font-normal text-slate-400">Waiting</span>}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">Charged only when found.</p>
        </div>

        <Pointer x={cx} y={cy} clickAt={D_CLICK} t={t} opacity={cOp} />
      </div>
    </Window>
  );
}

function DecisionMakers() {
  const { ref, clock, seam } = useFilm(D_DUR, D_PHONE + 400);
  const status = (i: number) => {
    if (i === 0) return clock < D_ROLE0 ? 'Waiting' : clock < D_MATCHED ? 'Checking roles in priority order…' : '3 of 5 roles matched';
    const at = i === 1 ? D_EMAIL : D_PHONE;
    return clock < at - 700 ? 'Waiting' : clock < at ? 'Checking sources…' : 'Found · later sources skipped';
  };
  return (
    <Section>
      <div ref={ref} id="contacts" className="grid scroll-mt-28 grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="order-2 lg:order-1">
          <div style={{ opacity: seam }} role="img" aria-label="Harvin checks the roles in your Target Profile in priority order, then runs email and phone waterfalls for the matched decision-maker, stopping at the first qualifying result.">
            <RolesDemo t={clock} />
          </div>
          <Foot>Illustrative example. Roles only; contact details masked, not real data.</Foot>
        </div>
        <div className="order-1 lg:order-2">
          <Eyebrow>Decision-makers</Eyebrow>
          <Heading>
            When the moment comes, <Accent>the right person is already there.</Accent>
          </Heading>
          <Lead>
            Harvin matches people to your Target Profile in priority order, then runs separate email and phone waterfalls and stops at the first qualifying result.
          </Lead>
          <ul className="mt-8 border-t border-slate-200 dark:border-white/[0.08]">
            {[
              { icon: Users, l: 'Match roles' },
              { icon: Mail, l: 'Email waterfall' },
              { icon: Phone, l: 'Phone waterfall' },
            ].map((r, i) => {
              const done = i === 0 ? clock >= D_MATCHED : clock >= (i === 1 ? D_EMAIL : D_PHONE);
              const RI = r.icon;
              return (
                <li key={r.l} className="flex items-center gap-4 border-b border-slate-200 py-4 dark:border-white/[0.08]">
                  <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg transition-colors duration-300 ${done ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-slate-400'}`}>
                    <RI size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-semibold text-slate-900 dark:text-white">{r.l}</span>
                    <span className="block truncate text-[13px] text-slate-500 dark:text-slate-400">{status(i)}</span>
                  </span>
                  {done && <Check size={16} strokeWidth={3} className="text-emerald-600 dark:text-emerald-400" />}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-[13.5px] text-slate-500 dark:text-slate-400">Charged only when found. 30+ sources across the waterfall.</p>
        </div>
      </div>
    </Section>
  );
}

/* ═══ 9 · What changes ══════════════════════════════════════════════════════ */

const STATS = [
  { to: 20, suffix: '+', l: 'signal types monitored on the accounts you choose' },
  { to: 30, suffix: '+', l: 'sources across Harvin’s email and phone waterfall' },
  { to: 650, suffix: 'M+', l: 'B2B profiles to find the right decision-makers' },
];
const REMOVED = [
  { area: 'Prioritization', before: 'Guessing from a static account list', after: 'Company Fit plus fresh signals' },
  { area: 'Monitoring', before: 'Revisiting accounts manually', after: 'Signal monitoring on the accounts you choose' },
  { area: 'Research', before: 'Opening websites, news and data tools', after: 'Structured company research in Account 360' },
  { area: 'People', before: 'Checking job titles by hand', after: 'Matching to your Target Profile' },
  { area: 'Contact data', before: 'Switching between providers', after: 'One email and phone waterfall' },
];
const O_FROM = 900;
const O_STEP = 900;
const O_DUR = O_FROM + O_STEP * REMOVED.length + 3000;

function Outcomes() {
  const { ref, clock, seam } = useFilm(O_DUR, O_DUR - 600);
  const done = REMOVED.filter((_, i) => clock >= O_FROM + i * O_STEP + 600).length;
  return (
    <Section>
      <div ref={ref}>
        <Eyebrow>What changes</Eyebrow>
        <Heading>
          Less account research. <Accent>More time on the accounts that are ready.</Accent>
        </Heading>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.l} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0E0D0B]">
              <p className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-slate-900 dark:text-white">
                <Count to={s.to} run={clock > 200} ms={1300} />
                {s.suffix}
              </p>
              <p className="mt-2.5 text-[13.5px] text-slate-500 dark:text-slate-400">{s.l}</p>
            </div>
          ))}
        </div>

        <div className="mt-4" style={{ opacity: seam }}>
          <Window title="Where Harvin removes work" right={<Tag tone="green">{`${done} of ${REMOVED.length} handled`}</Tag>}>
            <div className="hidden grid-cols-[150px_1fr_1fr] border-b border-slate-200 px-5 py-2 dark:border-white/[0.06] sm:grid">
              <MicroLabel>Workflow</MicroLabel>
              <MicroLabel>Before</MicroLabel>
              <MicroLabel className="text-ember-500 dark:text-ember-400">With Harvin</MicroLabel>
            </div>
            {REMOVED.map((r, i) => {
              const at = O_FROM + i * O_STEP;
              const strike = ease((clock - at) / 450);
              const land = ease((clock - at - 450) / 400);
              const active = clock >= at && clock < at + O_STEP;
              return (
                <div key={r.area} className={`relative grid gap-1 border-b border-slate-100 px-5 py-3 last:border-b-0 dark:border-white/[0.05] sm:grid-cols-[150px_1fr_1fr] sm:items-center ${active ? 'bg-sand-50 dark:bg-white/[0.02]' : ''}`}>
                  {active && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[2px] bg-ember-500" />}
                  <span className="text-[12.5px] text-slate-500 dark:text-slate-400">{r.area}</span>
                  <span className="relative w-fit text-[14px] text-slate-500 dark:text-slate-400">
                    {r.before}
                    <span aria-hidden="true" className="absolute left-0 right-0 top-1/2 h-px origin-left bg-slate-500 dark:bg-slate-400" style={{ transform: `scaleX(${strike})` }} />
                  </span>
                  <span className="flex items-center gap-2 text-[14px] font-semibold text-slate-900 dark:text-white" style={{ opacity: land, transform: `translateX(${(1 - land) * 10}px)` }}>
                    <span className="grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    {r.after}
                  </span>
                </div>
              );
            })}
          </Window>
        </div>
      </div>
    </Section>
  );
}

/* ═══ 10 · FAQs ═════════════════════════════════════════════════════════════ */

const FAQS = [
  {
    q: 'What is Account Intelligence in Harvin?',
    a: 'Account Intelligence tells your team which accounts to work and why now. Harvin combines Company Fit with live signals, then puts the company research, decision-makers and verified contacts for each account in one view.',
  },
  {
    q: 'How does Harvin decide which accounts deserve attention?',
    a: 'Two questions, answered separately. Company Fit asks whether you should sell to the company at all, based on what you sell and which companies converted. Signals ask whether there’s a reason to act now. An account moves up when it fits and something has changed.',
  },
  {
    q: 'What signals does Harvin track?',
    a: 'Harvin monitors 20+ signal types, including leadership changes, funding, hiring, expansion, technology changes and news. Each signal shows what happened, when, and which account it belongs to.',
  },
  {
    q: 'What is Account 360?',
    a: 'Account 360 is the single view of an account in Harvin: its Company Fit and the reasons behind it, researched company fields, recent signals, matched decision-makers and their verified email and phone.',
  },
  {
    q: 'Which plans include signal monitoring?',
    a: 'Signals are included on the Growth, Agency and Enterprise plans. Monitoring uses 5 credits per account per month, and every paid plan includes unlimited seats. See the pricing page for details.',
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section>
      <div id="faq" className="grid scroll-mt-24 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>FAQs</Eyebrow>
          <Heading>We thought you might ask</Heading>
        </div>
        <ul className="flex flex-col gap-1.5">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <li
                key={item.q}
                className={`rounded-xl border transition-colors duration-200 ${
                  isOpen ? 'border-ember-500/40 bg-white dark:border-ember-400/30 dark:bg-white/[0.03]' : 'border-slate-200/80 bg-white/50 hover:bg-white dark:border-white/[0.07] dark:bg-white/[0.01] dark:hover:bg-white/[0.03]'
                }`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 rounded-xl px-5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2"
                  >
                    <span className={`w-6 flex-shrink-0 font-mono text-[12px] font-semibold tabular-nums ${isOpen ? 'text-ember-500' : 'text-slate-400 dark:text-slate-500'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 text-[15px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-white">{item.q}</span>
                    <span className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full transition-all duration-300 ${isOpen ? 'rotate-45 bg-slate-950 dark:bg-white text-pure dark:text-slate-950' : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'}`}>
                      <Plus size={14} strokeWidth={2.5} />
                    </span>
                  </button>
                </h3>
                <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 pl-[60px] text-[14.5px] leading-[1.65] text-slate-600 dark:text-slate-400">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

/* ═══ 11 · CTA (same card as the Data Building closer) ══════════════════════ */

const CTA_ROWS = [
  { name: 'Etsy', fit: 92, sig: 'A new finance leader joins' },
  { name: 'Instacart', fit: 79, sig: 'Hiring across finance roles' },
  { name: 'HubSpot', fit: 84, sig: 'Enters a new market' },
];
const C_DUR = 7000;

function ListCard({ t }: { t: number }) {
  const upload = ease((t - 200) / 500);
  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.10)] dark:border-white/[0.08] dark:bg-[#0E0D0B]">
        <div className="flex items-center gap-2.5 border-b border-slate-200/70 px-4 py-3 dark:border-white/[0.05]" style={{ opacity: upload }}>
          <span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <FileSpreadsheet size={14} />
          </span>
          <span className="flex-1 text-[13px] font-semibold text-slate-900 dark:text-white">your_accounts.csv</span>
          <Tag tone={t > 3400 ? 'green' : 'plain'}>{t > 3400 ? 'Watching' : 'Scoring…'}</Tag>
        </div>
        {CTA_ROWS.map((r, i) => {
          const e = ease((t - 700 - i * 450) / 400);
          const s = ease((t - 2400 - i * 450) / 400);
          return (
            <div key={r.name} className={`flex items-center gap-3 px-4 py-2.5 ${i > 0 ? 'border-t border-slate-200/70 dark:border-white/[0.05]' : ''}`} style={{ opacity: e, transform: `translateX(${(1 - e) * 8}px)` }}>
              <CompanyLogo name={r.name} className="h-7 w-7 rounded-md" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-slate-900 dark:text-white">{r.name}</span>
                <span className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400" style={{ opacity: s }}>
                  <Zap size={10} className="text-ember-500" /> {r.sig}
                </span>
              </span>
              <FitRing value={r.fit} run={e > 0.5} size={36} numberClass="text-[10.5px]" />
            </div>
          );
        })}
        <div className="flex items-center gap-2 border-t border-slate-200/70 px-4 py-2.5 text-[12px] dark:border-white/[0.05]" style={{ opacity: ease((t - 3600) / 400) }}>
          <Radar size={13} className="text-ember-500" />
          <span className="text-slate-600 dark:text-slate-300">Signals monitored on every account</span>
        </div>
      </div>
      <MicroLabel className="mt-3">Illustrative example · logos belong to their owners; scores are not real data</MicroLabel>
    </div>
  );
}

function Cta() {
  const { openModal } = useModal();
  const { ref, clock, seam } = useFilm(C_DUR, C_DUR - 500);
  return (
    <section className="border-t border-slate-200 bg-sand-100 px-4 py-20 dark:border-white/[0.06] dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1300px] overflow-hidden rounded-2xl border border-slate-200 bg-sand-100 shadow-[0_4px_32px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#0F0E0C] dark:shadow-[0_4px_40px_rgba(0,0,0,0.35)]">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-500">Get started</p>
            <Heading className="mt-4">
              Give Harvin <Accent>your account list.</Accent>
            </Heading>
            <Lead className="max-w-[500px]">
              Share the accounts your team is working today, or your best customers. We’ll show you which ones fit, and which have a reason to act now.
            </Lead>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => openModal('talk-to-sales')}
                className="group inline-flex items-center gap-2 rounded-xl bg-slate-950 dark:bg-white px-6 py-3.5 text-[15px] font-semibold text-pure dark:text-slate-950 shadow-[0_2px_8px_rgba(13,13,12,0.3)] transition-all duration-200 hover:bg-slate-800 dark:hover:bg-slate-200 hover:shadow-[0_4px_16px_rgba(13,13,12,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2"
              >
                See Harvin on your accounts
                <ArrowRight size={16} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
          <div ref={ref} className="relative flex items-center overflow-hidden border-t border-slate-200 bg-sand-200/60 p-6 dark:border-white/[0.08] dark:bg-white/[0.02] sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgb(var(--ember-500)/0.10),transparent_55%)]" />
            <div className="relative w-full" style={{ opacity: seam }}>
              <ListCard t={clock} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══ Page ═══════════════════════════════════════════════════════════════════ */

export default function AccountIntelligence() {
  return (
    <>
      <Hero />
      <ProblemFilm />
      <HowItWorksFilm />
      <FitAndSignals />
      <SignalTypesFilm />
      <Example />
      <Account360 />
      <DecisionMakers />
      <Outcomes />
      <Faq />
      <Cta />
    </>
  );
}
