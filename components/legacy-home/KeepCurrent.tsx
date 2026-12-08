'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Building2, Contact, Loader2, MailCheck, RefreshCw, Sparkles, TrendingUp, UserPlus, UserRound, X } from 'lucide-react';
import { portalUrl } from '@/lib/portal';
import { Accent, Eyebrow, Heading, Lead, Section, TextLink } from './ui';
import { CompanyLogo, stageVars } from './data-building/shared';

/**
 * "Keep your list current" — targets change; Harvin keeps checking them.
 *
 * Left: a film on a fixed 480×476 stage that scales to the column. The target
 * list from UploadList ("Last checked 7 days ago") runs a new check: a scan
 * line walks the rows and each one reacts — a new decision-maker, a refreshed
 * contact, a fit change, a company update, one that no longer fits (it strikes
 * and collapses out) — then a newly discovered company slides in at the top.
 * The footer counts up this week's changes across the whole list.
 * Right: copy and the five kinds of change; each lights up as it happens.
 *
 * One frame clock; plays while in view; reduced motion shows the final frame.
 * Real company logos; roles only; changes marked "example" are illustrative,
 * as are fit scores and the weekly totals.
 */

const PORTAL_HREF = portalUrl();

type EvKind = 'person' | 'contact' | 'fit' | 'removed' | 'company';
type Row = {
  name: string;
  fit: number;
  dm: string;
  ev?: { kind: EvKind; pill: string; sub: string; dmNew?: string; fitNew?: number };
};
const ROWS: Row[] = [
  { name: 'Etsy', fit: 92, dm: 'Head of Payments', ev: { kind: 'person', pill: 'New decision-maker', sub: 'VP Treasury, new in role', dmNew: 'VP Treasury' } },
  { name: 'eBay', fit: 90, dm: 'VP Finance', ev: { kind: 'contact', pill: 'Contact refreshed', sub: 'Email re-verified' } },
  { name: 'HubSpot', fit: 72, dm: 'CFO', ev: { kind: 'fit', pill: 'Fit 72 → 86', sub: 'New markets · example', fitNew: 86 } },
  { name: 'Mailchimp', fit: 64, dm: 'Head of Finance', ev: { kind: 'removed', pill: 'No longer fits', sub: 'Now part of Intuit' } },
  { name: 'DoorDash', fit: 86, dm: 'VP Finance', ev: { kind: 'company', pill: 'Company update', sub: 'Expansion · example' } },
  { name: 'Instacart', fit: 81, dm: 'Head of Payments' },
];
const NEW_ROW = { name: 'Gusto', fit: 84, dm: 'Head of Payments', pill: 'New company', sub: 'Now fits your criteria' };
const REMOVED_IDX = ROWS.findIndex((r) => r.ev?.kind === 'removed');
const CHANGES = ROWS.filter((r) => r.ev).length + 1;

const TALLIES = [
  { value: 34, prefix: '+', label: 'new companies' },
  { value: 51, prefix: '+', label: 'new people' },
  { value: 12, prefix: '', label: 'fit changes' },
  { value: 7, prefix: '', label: 'removed' },
];

const WATCHES = [
  { name: 'New companies', desc: 'See newly discovered companies that now fit your criteria.', Icon: Building2 },
  { name: 'New decision-makers', desc: 'Find relevant people who joined or moved into target roles.', Icon: UserPlus },
  { name: 'Fit changes', desc: 'See when new information makes a company more or less relevant.', Icon: TrendingUp },
  { name: 'Company changes', desc: 'Track expansion, leadership moves, funding and other useful updates.', Icon: RefreshCw },
  { name: 'Fresh contact data', desc: 'Refresh emails and phone numbers when needed.', Icon: Contact },
];

/* ── Timeline (ms) ─────────────────────────────────────────────────────── */
const DUR = 14500;
const T_CHECK = 900;
const T_ROW0 = 1500;
const ROW_STEP = 900;
const evAt = (i: number) => T_ROW0 + i * ROW_STEP;
const T_SCAN_END = evAt(ROWS.length);
const T_INSERT = T_SCAN_END + 200;
const T_COLLAPSE = T_INSERT + 80; // overlaps the insert so the list never grows past ~6 rows
const T_DONE = T_COLLAPSE + 600;
const FADE_MS = 600;

/** When each "watch" on the right lights up. */
const WATCH_AT = [T_INSERT, evAt(0), evAt(2), evAt(4), evAt(1)];
const WATCH_MS = 1500;

/* ── Stage geometry ────────────────────────────────────────────────────── */
const W = 480;
const H = 476;
const HEAD_H = 58;
const TH_H = 30;
const ROW_H = 50;
const TOP = HEAD_H + TH_H;
const FOOT_H = 58;
const COL = { name: 16, fit: 158, dm: 206, change: 338 };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v: number) => {
  const x = clamp(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const STYLES = stageVars('kc-stage');

export default function KeepCurrent() {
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
            Illustrative example · roles only; changes marked &ldquo;example&rdquo;, fit scores and weekly totals are not real data
          </p>
        </div>

        {/* ── Right: copy + what Harvin watches ───────────────────────── */}
        <div className="order-1 min-w-0 lg:order-2">
          <Eyebrow>Keep your list current</Eyebrow>
          <Heading>
            Your target companies keep changing. <Accent>Harvin keeps up.</Accent>
          </Heading>
          <Lead>
            New companies appear. Decision-makers change roles. Businesses expand. Priorities shift. Harvin keeps checking the companies you
            care about and helps surface what changed, so your team is not working from an outdated list.
          </Lead>

          <p className="mt-7 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-500 short:mt-5 dark:text-slate-400">
            Stay on top of changes
          </p>
          <ul className="mt-3 flex flex-col">
            {WATCHES.map(({ name, desc, Icon }, i) => {
              const lit = !reduced && clock >= WATCH_AT[i] && clock < WATCH_AT[i] + WATCH_MS;
              return (
                <li key={name} className="flex items-start gap-3 border-t border-slate-200/80 py-2.5 short:py-2 dark:border-white/[0.06]">
                  <span
                    className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg transition-colors duration-300 ${
                      lit
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'bg-white text-slate-500 ring-1 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-400 dark:ring-white/10'
                    }`}
                  >
                    <Icon size={14} strokeWidth={2} />
                  </span>
                  <span>
                    <span className={`block text-[14px] font-semibold transition-colors duration-300 ${lit ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                      {name}
                    </span>
                    <span className="block text-[13px] leading-[1.45] text-slate-500 dark:text-slate-400">{desc}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <TextLink href={PORTAL_HREF} className="mt-6">
            Review what changed
          </TextLink>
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
    <div ref={ref} className="kc-stage relative w-full" style={{ height: H * scale, overflowX: 'clip' }}>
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
  const fade = Math.min(ease(clock / 400), 1 - ease((clock - (DUR - FADE_MS)) / FADE_MS));
  const checking = clock >= T_CHECK && clock < T_DONE;
  const done = clock >= T_DONE;
  const insert = easeInOut((clock - T_INSERT) / 600);
  const collapse = easeInOut((clock - T_COLLAPSE) / 550);
  const scanOn = clock >= T_ROW0 - 300 && clock < T_SCAN_END;
  const scanY = TOP + ((clock - T_ROW0) / ROW_STEP + 0.5) * ROW_H;
  const tallies = ease((clock - T_DONE) / 900);

  return (
    <div
      className="absolute inset-0"
      style={{ opacity: fade }}
      role="img"
      aria-label="Harvin re-checks a target list: a new decision-maker at Etsy, a refreshed contact at eBay, HubSpot's fit rises, Mailchimp no longer fits and is removed, DoorDash has a company update, and Gusto is added as a new company."
    >
      <div
        className="absolute inset-0 overflow-hidden rounded-2xl border"
        style={{ background: 'var(--panel)', borderColor: 'rgb(var(--ink)/0.1)', boxShadow: '0 24px 60px rgb(0 0 0 / calc(var(--sh) * 1.1))' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b px-4" style={{ height: HEAD_H, borderColor: 'rgb(var(--ink)/0.08)' }}>
          <span
            className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg"
            style={{ background: checking ? 'rgb(var(--ink))' : 'rgb(var(--ink)/0.06)', color: checking ? 'var(--panel)' : 'rgb(var(--ink)/0.7)', transition: 'all 250ms' }}
          >
            <RefreshCw size={16} style={{ transform: `rotate(${checking ? (clock - T_CHECK) * 0.36 : 0}deg)` }} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14.5px] font-semibold leading-tight text-[rgb(var(--ink))]">Target list</span>
            <span className="block text-[11.5px] text-[rgb(var(--ink)/0.55)]">
              {done ? `Checked just now · ${CHANGES} changes` : checking ? 'Checking for changes…' : 'Last checked 7 days ago'}
            </span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{ background: done ? 'rgb(13 13 12)' : 'rgb(var(--ink)/0.07)', color: done ? '#fff' : 'rgb(var(--ink)/0.65)', transition: 'all 300ms' }}
          >
            {checking ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
            {done ? `${CHANGES} to review` : 'Weekly check'}
          </span>
        </div>

        {/* Column heads */}
        <div
          className="absolute inset-x-0 border-b text-[10px] font-semibold uppercase tracking-[0.08em] text-[rgb(var(--ink)/0.45)]"
          style={{ top: HEAD_H, height: TH_H, background: 'var(--panel2)', borderColor: 'rgb(var(--ink)/0.08)' }}
        >
          {[
            ['Company', COL.name],
            ['Fit', COL.fit],
            ['Decision-maker', COL.dm],
            ['What changed', COL.change],
          ].map(([l, x]) => (
            <span key={l as string} className="absolute top-1/2 -translate-y-1/2" style={{ left: x as number }}>
              {l}
            </span>
          ))}
        </div>

        {/* New company slides in at the top */}
        {insert > 0 && (
          <ListRow
            y={TOP}
            height={ROW_H * insert}
            opacity={insert}
            highlight
            name={NEW_ROW.name}
            sub={NEW_ROW.sub}
            fit={NEW_ROW.fit}
            dm={NEW_ROW.dm}
            pill={<Pill kind="new" at={T_INSERT + 250} clock={clock} label={NEW_ROW.pill} />}
          />
        )}

        {/* Existing rows */}
        {ROWS.map((r, i) => {
          const ev = r.ev;
          const fired = !!ev && clock >= evAt(i);
          const removed = ev?.kind === 'removed';
          const shiftDown = insert * ROW_H;
          const shiftUp = i > REMOVED_IDX ? collapse * ROW_H : 0;
          const y = TOP + i * ROW_H + shiftDown - shiftUp;
          const flash = fired ? Math.max(0, 1 - (clock - evAt(i)) / 800) : 0;
          const fitNow = ev?.fitNew && fired ? Math.round(r.fit + (ev.fitNew - r.fit) * ease((clock - evAt(i)) / 600)) : r.fit;
          return (
            <ListRow
              key={r.name}
              y={y}
              height={removed ? ROW_H * (1 - collapse) : ROW_H}
              opacity={removed ? 1 - collapse : 1}
              struck={removed && fired}
              flash={flash}
              name={r.name}
              sub={fired ? ev!.sub : undefined}
              fit={fitNow}
              fitUp={ev?.kind === 'fit' && fired}
              dm={ev?.dmNew && fired ? ev.dmNew : r.dm}
              dmNew={!!ev?.dmNew && fired}
              pill={ev ? <Pill kind={ev.kind} at={evAt(i)} clock={clock} label={ev.pill} /> : null}
            />
          );
        })}

        {/* Scan line */}
        {scanOn && (
          <span
            className="pointer-events-none absolute inset-x-0 h-[2px]"
            style={{
              top: scanY,
              opacity: clamp((clock - (T_ROW0 - 300)) / 250) * (1 - clamp((clock - (T_SCAN_END - 250)) / 250)),
              background: 'linear-gradient(90deg, transparent, rgb(var(--ember-500) / 0.75), transparent)',
              boxShadow: '0 0 12px rgb(var(--ember-500) / 0.35)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Footer: this week across the whole list */}
        <div className="absolute inset-x-0 bottom-0 flex items-center border-t px-4" style={{ height: FOOT_H, borderColor: 'rgb(var(--ink)/0.08)', background: 'var(--panel2)' }}>
          <span className="mr-3 w-[74px] flex-shrink-0 text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] text-[rgb(var(--ink)/0.45)]">
            This week, whole list
          </span>
          <span className="grid flex-1 grid-cols-4">
            {TALLIES.map((tl, k) => (
              <span key={tl.label} className="flex flex-col items-center" style={{ borderLeft: k ? '1px solid rgb(var(--ink)/0.07)' : 'none' }}>
                <span
                  className="text-[17px] font-semibold leading-none tabular-nums"
                  style={{ color: k === 0 ? 'rgb(var(--ember-500))' : 'rgb(var(--ink))', opacity: 0.2 + 0.8 * tallies }}
                >
                  {tallies > 0.01 ? `${tl.prefix}${Math.round(tl.value * tallies)}` : '—'}
                </span>
                <span className="mt-1 text-[10px] text-[rgb(var(--ink)/0.5)]">{tl.label}</span>
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function ListRow({
  y,
  height,
  opacity,
  name,
  sub,
  fit,
  fitUp,
  dm,
  dmNew,
  pill,
  struck,
  flash = 0,
  highlight,
}: {
  y: number;
  height: number;
  opacity: number;
  name: string;
  sub?: string;
  fit: number;
  fitUp?: boolean;
  dm: string;
  dmNew?: boolean;
  pill: React.ReactNode;
  struck?: boolean;
  flash?: number;
  highlight?: boolean;
}) {
  if (height <= 0.5) return null;
  return (
    <div
      className="absolute inset-x-0 overflow-hidden border-b"
      style={{
        top: y,
        height,
        opacity,
        borderColor: 'rgb(var(--ink)/0.06)',
        background: highlight ? 'rgb(var(--ember-500) / 0.05)' : flash > 0 ? `rgb(var(--ember-500) / ${0.06 * flash})` : 'transparent',
      }}
    >
      <div className="relative" style={{ height: ROW_H }}>
        <span className="absolute flex items-center gap-2" style={{ left: COL.name, top: 0, height: ROW_H, width: COL.fit - COL.name - 8 }}>
          <CompanyLogo name={name} className="rounded-md" style={{ width: 24, height: 24, filter: struck ? 'grayscale(1)' : 'none', opacity: struck ? 0.6 : 1 }} />
          <span className="min-w-0">
            <span
              className={`block truncate text-[13px] font-semibold leading-tight ${struck ? 'line-through' : ''}`}
              style={{ color: struck ? 'rgb(var(--ink)/0.45)' : 'rgb(var(--ink))' }}
            >
              {name}
            </span>
            {sub && <span className="block truncate text-[10px] leading-tight text-[rgb(var(--ink)/0.5)]">{sub}</span>}
          </span>
        </span>
        <span className="absolute flex items-center" style={{ left: COL.fit, top: 0, height: ROW_H }}>
          <span
            className="rounded-md px-1.5 py-0.5 text-[11.5px] font-bold tabular-nums"
            style={{
              background: struck ? 'rgb(var(--ink)/0.05)' : fit >= 80 ? 'rgb(var(--ink))' : 'rgb(var(--ink)/0.08)',
              color: struck ? 'rgb(var(--ink)/0.4)' : fit >= 80 ? 'var(--panel)' : 'rgb(var(--ink))',
              boxShadow: fitUp ? '0 0 0 2px rgb(var(--ember-500) / 0.5)' : 'none',
              transition: 'background 300ms, color 300ms',
            }}
          >
            {fit}
          </span>
        </span>
        <span className="absolute flex items-center gap-1.5" style={{ left: COL.dm, top: 0, height: ROW_H, width: COL.change - COL.dm - 8 }}>
          <UserRound size={12} className="flex-shrink-0 text-[rgb(var(--ink)/0.5)]" />
          <span
            className="truncate text-[12px] font-medium"
            style={{ color: struck ? 'rgb(var(--ink)/0.4)' : 'rgb(var(--ink))', fontWeight: dmNew ? 700 : 500 }}
          >
            {dm}
          </span>
        </span>
        <span className="absolute flex items-center" style={{ left: COL.change, top: 0, height: ROW_H }}>
          {pill}
        </span>
      </div>
    </div>
  );
}

const PILL_ICON: Record<EvKind | 'new', typeof UserPlus> = {
  person: UserPlus,
  contact: MailCheck,
  fit: TrendingUp,
  removed: X,
  company: RefreshCw,
  new: Building2,
};

function Pill({ kind, at, clock, label }: { kind: EvKind | 'new'; at: number; clock: number; label: string }) {
  const e = ease((clock - at) / 320);
  if (e <= 0) return null;
  const pop = clock - at < 320 ? 1 + 0.12 * Math.sin(Math.PI * clamp((clock - at) / 320)) : 1;
  const Icon = PILL_ICON[kind];
  const style =
    kind === 'new'
      ? { background: 'rgb(13 13 12)', color: '#fff', borderColor: 'rgb(13 13 12)' }
      : kind === 'removed'
        ? { background: 'transparent', color: 'rgb(var(--ink)/0.5)', borderColor: 'rgb(var(--ink)/0.15)' }
        : kind === 'fit'
          ? { background: 'rgb(var(--ink))', color: 'var(--panel)', borderColor: 'rgb(var(--ink))' }
          : { background: 'var(--panel)', color: 'rgb(var(--ink))', borderColor: 'rgb(var(--ink)/0.2)' };
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-semibold"
      style={{ ...style, opacity: e, transform: `scale(${pop}) translateX(${(1 - e) * 8}px)` }}
    >
      <Icon size={10} strokeWidth={2.6} />
      {label === 'Fit 72 → 86' ? (
        <>
          Fit 72 <ArrowRight size={9} strokeWidth={3} /> 86
        </>
      ) : (
        label
      )}
    </span>
  );
}
