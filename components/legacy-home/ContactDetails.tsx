'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { Accent, Eyebrow, Heading, Lead, Section, TextLink } from './ui';
import { CompanyLogo, DemoCursor, stageVars } from './data-building/shared';
import { CREDIT_COSTS } from '@/lib/pricing';

/**
 * "Decision-makers & contacts", part two (follows PeopleSearch): once the right
 * person is matched, Harvin finds how to reach them.
 *
 * Left: a cursor-driven product demo on a fixed 480×372 stage that scales to
 * the column (same style as the Enrich Column and Company Profile demos). The
 * three Etsy buyers PeopleSearch shortlisted (roles only) sit in a list; the
 * cursor selects all, clicks "Find email & phone", and each row's email and
 * phone fill in — a "+N" chip flies into the credits counter for every contact
 * found. The VP Finance phone isn't found, and the cursor points out that it
 * cost nothing, then rests on the credits total.
 *
 * Right: copy; the channel being searched lights up. One frame clock; plays
 * while in view; reduced motion shows the final frame. Contacts are masked.
 */

type Kind = 'email' | 'phone';
const KINDS: Kind[] = ['email', 'phone'];
const ROWS: { role: string; email: string | null; phone: string | null }[] = [
  { role: 'Chief Financial Officer', email: 'c•••••@etsy.com', phone: '+1 •••-••42' },
  { role: 'VP Finance', email: 'v•••••@etsy.com', phone: null },
  { role: 'Treasury & FX Lead', email: 't•••••@etsy.com', phone: '+1 •••-••07' },
];
const FOUND = ROWS.reduce((n, r) => n + (r.email ? 1 : 0) + (r.phone ? 1 : 0), 0);
const TOTAL = ROWS.reduce((n, r) => n + (r.email ? CREDIT_COSTS.email : 0) + (r.phone ? CREDIT_COSTS.phone : 0), 0);

const CHANNELS = [
  { key: 'email' as const, name: 'Work email', Icon: Mail },
  { key: 'phone' as const, name: 'Direct or mobile phone number', Icon: Phone },
];

/* ── Timeline (ms) ─────────────────────────────────────────────────────── */
const DUR = 12500;
const T_SELECT = 1050; // cursor clicks "select all"
const T_FIND = 2250; // cursor clicks "Find email & phone"
const T_ROW = 2600; // first row starts
const ROW_STEP = 1250;
const CELL_AT: Record<Kind, number> = { email: 650, phone: 1100 }; // after row start
const SHIMMER_FROM: Record<Kind, number> = { email: 0, phone: 300 };
const T_DONE = T_ROW + (ROWS.length - 1) * ROW_STEP + CELL_AT.phone + 250;
const T_HINT_MISS = T_DONE + 700;
const T_HINT_TOTAL = T_HINT_MISS + 1500;
const FLY_MS = 700;
const FADE_MS = 500;

const cellAt = (i: number, k: Kind) => T_ROW + i * ROW_STEP + CELL_AT[k];

/* ── Stage geometry ────────────────────────────────────────────────────── */
const W = 480;
const H = 372;
const WIN = { x: 0, y: 8, w: 480, h: 336 };
const HEAD_H = 56;
const TH_H = 34;
const ROW_H = 58;
const rowTop = (i: number) => WIN.y + HEAD_H + TH_H + i * ROW_H;
const COL = { check: 30, role: 52, email: 200, phone: 356 };
const FOOT_Y = rowTop(ROWS.length);

const P = {
  start: { x: 470, y: H - 6 },
  selectAll: { x: COL.check + 2, y: WIN.y + HEAD_H + TH_H / 2 + 2 },
  find: { x: 392, y: WIN.y + HEAD_H / 2 + 2 },
  miss: { x: COL.phone + 48, y: rowTop(1) + ROW_H / 2 + 4 },
  total: { x: 150, y: FOOT_Y + 36 },
};
const PATH = [
  { at: 0, ...P.start },
  { at: T_SELECT, ...P.selectAll },
  { at: T_FIND, ...P.find },
  { at: T_HINT_MISS, ...P.miss },
  { at: T_HINT_TOTAL, ...P.total },
];
const MOVE_MS = 650;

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
      const m = easeInOut((t - (arrive - MOVE_MS)) / MOVE_MS);
      return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m };
    }
  }
  const last = PATH[PATH.length - 1];
  return { x: last.x, y: last.y };
}

const STYLES = stageVars('cd-stage');

export default function ContactDetails() {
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
  const searching = (kind: Kind) =>
    !reduced && ROWS.some((_, i) => clock >= T_ROW + i * ROW_STEP + SHIMMER_FROM[kind] && clock < cellAt(i, kind));

  return (
    <Section>
      <style>{STYLES}</style>
      <div ref={ref} className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        {/* ── Left: the demo ──────────────────────────────────────────── */}
        <div className="order-2 min-w-0 lg:order-1">
          <ScaledStage>
            <Demo clock={clock} reduced={reduced} />
          </ScaledStage>
          <p className="mt-3 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
            Illustrative example · roles only, contacts masked; logo belongs to its owner
          </p>
        </div>

        {/* ── Right: copy ─────────────────────────────────────────────── */}
        <div className="order-1 min-w-0 lg:order-2">
          <Eyebrow>People Search</Eyebrow>
          <Heading>
            Then find their <Accent>contact details.</Accent>
          </Heading>
          <Lead>Once the right person is matched, Harvin finds their:</Lead>

          <ul className="mt-6 flex flex-col gap-3">
            {CHANNELS.map(({ key, name, Icon }) => {
              const lit = searching(key);
              return (
                <li
                  key={name}
                  className={`flex items-center gap-3.5 rounded-xl border px-4 py-3 transition-colors duration-300 ${
                    lit
                      ? 'border-slate-900/70 bg-white dark:border-white/40 dark:bg-white/[0.05]'
                      : 'border-slate-200 bg-white/70 dark:border-white/[0.08] dark:bg-white/[0.02]'
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg transition-colors duration-300 ${
                      lit ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300'
                    }`}
                  >
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1 text-[15px] font-semibold text-slate-900 dark:text-white">{name}</span>
                  <span className="flex-shrink-0 text-[12px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                    {CREDIT_COSTS[key]} credit{CREDIT_COSTS[key] === 1 ? '' : 's'} if found
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 flex items-start gap-2 text-[14px] leading-[1.55] text-slate-600 dark:text-slate-400">
            <Check size={15} strokeWidth={2.4} className="mt-[3px] flex-shrink-0 text-ember-500" />
            Contact details are searched across multiple sources and charged only when found.
          </p>

          <TextLink href="/data-building#decision-makers" className="mt-6">
            Explore People Search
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
    <div ref={ref} className="cd-stage relative w-full" style={{ height: H * scale }}>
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
  const selected = (i: number) => clock >= T_SELECT + 60 + i * 90;
  const allSelected = clock >= T_SELECT;
  const finding = clock >= T_FIND && clock < T_DONE;
  const done = clock >= T_DONE;
  const rowNow = Math.min(ROWS.length, Math.max(1, Math.floor((clock - T_ROW) / ROW_STEP) + 1));

  let credits = 0;
  ROWS.forEach((r, i) =>
    KINDS.forEach((k) => {
      if (r[k] && clock >= cellAt(i, k) + FLY_MS) credits += CREDIT_COSTS[k];
    }),
  );
  const found = ROWS.reduce((n, r, i) => n + KINDS.filter((k) => r[k] && clock >= cellAt(i, k)).length, 0);
  const bump = ROWS.flatMap((r, i) => KINDS.filter((k) => r[k]).map((k) => cellAt(i, k) + FLY_MS)).find((at) => clock >= at && clock < at + 350);
  const cursor = cursorAt(clock);
  const cursorO = reduced ? 0 : Math.min(ease(clock / 300), 1 - ease((clock - (DUR - FADE_MS - 200)) / 300));
  const clickAt = clock >= T_FIND ? T_FIND : T_SELECT;

  return (
    <div
      className="absolute inset-0"
      style={{ opacity: fade }}
      role="img"
      aria-label={`A list of three Etsy buyers. Find email and phone fills in ${FOUND} contacts; the VP Finance phone isn't found and costs nothing. ${TOTAL} credits in total.`}
    >
      {/* Window */}
      <div
        className="absolute overflow-hidden rounded-2xl border"
        style={{
          left: WIN.x,
          top: WIN.y,
          width: WIN.w,
          height: WIN.h,
          background: 'var(--panel)',
          borderColor: 'rgb(var(--ink)/0.1)',
          boxShadow: '0 24px 60px rgb(0 0 0 / calc(var(--sh) * 1.1))',
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-2.5 border-b px-4" style={{ height: HEAD_H, borderColor: 'rgb(var(--ink)/0.08)' }}>
          <CompanyLogo name="Etsy" className="rounded-lg" style={{ width: 28, height: 28 }} />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold leading-tight text-[rgb(var(--ink))]">Buyers at Etsy</span>
            <span className="block text-[11px] text-[rgb(var(--ink)/0.5)]">{ROWS.length} people · Finance, head and above</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[12px] font-semibold"
            style={{
              background: done ? 'rgb(var(--ink)/0.07)' : 'rgb(var(--ink))',
              color: done ? 'rgb(var(--ink))' : 'var(--panel)',
              transform: `scale(${clock >= T_FIND && clock < T_FIND + 160 ? 0.95 : 1})`,
              transition: 'background 250ms, color 250ms, transform 120ms',
            }}
          >
            {done ? <Check size={13} strokeWidth={3} /> : finding ? <Loader2 size={13} className="animate-spin" /> : <Mail size={13} />}
            {done ? `${FOUND} found` : finding ? `Finding… ${rowNow}/${ROWS.length}` : 'Find email & phone'}
          </span>
        </div>

        {/* Column heads */}
        <div
          className="relative flex items-center border-b text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[rgb(var(--ink)/0.45)]"
          style={{ height: TH_H, borderColor: 'rgb(var(--ink)/0.08)', background: 'var(--panel2)' }}
        >
          <Checkbox x={COL.check} on={allSelected} />
          <span className="absolute" style={{ left: COL.role }}>
            Role
          </span>
          <span className="absolute flex items-center gap-1" style={{ left: COL.email }}>
            <Mail size={11} /> Work email
          </span>
          <span className="absolute flex items-center gap-1" style={{ left: COL.phone }}>
            <Phone size={11} /> Phone
          </span>
        </div>

        {/* Rows */}
        {ROWS.map((r, i) => {
          const active = finding && rowNow - 1 === i;
          return (
            <div
              key={r.role}
              className="absolute left-0 right-0 border-b"
              style={{
                top: rowTop(i) - WIN.y,
                height: ROW_H,
                borderColor: 'rgb(var(--ink)/0.06)',
                background: active ? 'rgb(var(--ink)/0.03)' : 'transparent',
                transition: 'background 250ms',
              }}
            >
              <Checkbox x={COL.check} on={selected(i)} />
              <span className="absolute flex items-center gap-2" style={{ left: COL.role, top: 0, height: ROW_H, width: COL.email - COL.role - 8 }}>
                <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full" style={{ background: 'rgb(var(--ink))', color: 'var(--panel)' }}>
                  <UserRound size={13} />
                </span>
                <span className="min-w-0 text-[12.5px] font-semibold leading-[1.2] text-[rgb(var(--ink))]">{r.role}</span>
              </span>
              {KINDS.map((k) => (
                <Cell key={k} kind={k} value={r[k]} i={i} clock={clock} />
              ))}
            </div>
          );
        })}

        {/* Footer */}
        <div
          className="absolute left-0 right-0 flex items-center justify-between px-4"
          style={{ top: FOOT_Y - WIN.y, height: WIN.h - (FOOT_Y - WIN.y) }}
        >
          <span className="flex items-baseline gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--ink)/0.5)]">Credits used</span>
            <span
              className="inline-block text-[20px] font-semibold tabular-nums text-[rgb(var(--ink))]"
              style={{ transform: `scale(${bump !== undefined ? 1.18 : 1})`, transition: 'transform 200ms' }}
            >
              {credits}
            </span>
          </span>
          <span className="text-[11.5px] text-[rgb(var(--ink)/0.55)]" style={{ opacity: 1 - ease((clock - T_HINT_TOTAL + 200) / 250) }}>
            {found} found · charged only when found
          </span>
        </div>
      </div>

      {/* "+N" chips flying from a filled cell into the credits counter */}
      {ROWS.map((r, i) =>
        KINDS.map((k) => {
          if (!r[k]) return null;
          const s = (clock - cellAt(i, k)) / FLY_MS;
          if (s <= 0 || s >= 1) return null;
          const m = easeInOut(s);
          const x0 = (k === 'email' ? COL.email : COL.phone) + 90;
          const y0 = rowTop(i) + 18;
          const x1 = 138;
          const y1 = FOOT_Y + 14;
          return (
            <span
              key={`${i}-${k}`}
              className="absolute whitespace-nowrap rounded-full bg-slate-950 dark:bg-white px-2 py-0.5 text-[11px] font-semibold text-pure dark:text-slate-950"
              style={{
                left: x0 + (x1 - x0) * m,
                top: y0 + (y1 - y0) * m - Math.sin(m * Math.PI) * 22,
                opacity: s < 0.1 ? s / 0.1 : 1 - clamp((s - 0.85) / 0.15),
                zIndex: 5,
              }}
            >
              +{CREDIT_COSTS[k]}
            </span>
          );
        }),
      )}

      {/* Hints */}
      <Hint at={T_HINT_MISS} until={T_HINT_TOTAL - 250} clock={clock} x={P.miss.x - 70} y={P.miss.y - 50}>
        No phone found · nothing charged
      </Hint>
      <Hint at={T_HINT_TOTAL} until={DUR - FADE_MS} clock={clock} x={P.total.x + 26} y={FOOT_Y + 14}>
        {TOTAL} credits for {FOUND} contacts found
      </Hint>

      {/* Cursor */}
      {cursorO > 0 && (
        <span style={{ opacity: cursorO }}>
          <DemoCursor x={cursor.x} y={cursor.y} clickAt={clickAt} t={clock} />
        </span>
      )}
    </div>
  );
}

function Checkbox({ x, on }: { x: number; on: boolean }) {
  return (
    <span
      className="absolute top-1/2 grid h-4 w-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded border"
      style={{
        left: x,
        background: on ? 'rgb(var(--ink))' : 'var(--panel)',
        borderColor: `rgb(var(--ink) / ${on ? 1 : 0.25})`,
        color: 'var(--panel)',
        transition: 'background 180ms, border-color 180ms',
      }}
    >
      {on && <Check size={10} strokeWidth={3.5} />}
    </span>
  );
}

function Cell({ kind, value, i, clock }: { kind: Kind; value: string | null; i: number; clock: number }) {
  const rowStart = T_ROW + i * ROW_STEP;
  const at = cellAt(i, kind);
  const working = clock >= rowStart + SHIMMER_FROM[kind] && clock < at;
  const resolved = clock >= at;
  const v = ease((clock - at) / 320);
  const glow = resolved && value ? Math.max(0, 1 - (clock - at) / 700) : 0;
  const left = kind === 'email' ? COL.email : COL.phone;
  const width = kind === 'email' ? COL.phone - COL.email - 10 : W - COL.phone - 14;
  return (
    <span className="absolute flex items-center" style={{ left: left - 6, top: 0, height: ROW_H, width }}>
      <span
        className="flex h-8 w-full items-center gap-1.5 rounded-md px-1.5"
        style={{
          boxShadow: glow > 0 ? `0 0 0 ${3 * glow}px rgb(var(--ember-500) / ${0.25 * glow})` : 'none',
          background: glow > 0 ? `rgb(var(--ember-500) / ${0.06 * glow})` : 'transparent',
        }}
      >
        {resolved ? (
          value ? (
            <>
              <span
                className="min-w-0 flex-1 truncate text-[12px] font-semibold tabular-nums text-[rgb(var(--ink))]"
                style={{ opacity: v, filter: `blur(${(1 - v) * 3}px)` }}
              >
                {value}
              </span>
              {kind === 'email' ? (
                <ShieldCheck size={12} className="flex-shrink-0 text-[rgb(var(--ink)/0.7)]" style={{ opacity: v }} />
              ) : (
                <Check size={12} strokeWidth={3} className="flex-shrink-0 text-[rgb(var(--ink)/0.7)]" style={{ opacity: v }} />
              )}
            </>
          ) : (
            <span className="text-[12px] text-[rgb(var(--ink)/0.4)]" style={{ opacity: v }}>
              — Not found
            </span>
          )
        ) : working ? (
          <span className="h-2 w-24 animate-pulse rounded-full bg-[rgb(var(--ink)/0.14)]" />
        ) : (
          <span className="h-2 w-20 rounded-full bg-[rgb(var(--ink)/0.06)]" />
        )}
      </span>
    </span>
  );
}

function Hint({ at, until, clock, x, y, children }: { at: number; until: number; clock: number; x: number; y: number; children: React.ReactNode }) {
  const o = ease((clock - at) / 250) * (1 - ease((clock - until) / 250));
  if (o <= 0) return null;
  return (
    <span
      className="absolute whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold"
      style={{
        left: x,
        top: y,
        zIndex: 6,
        background: 'rgb(var(--ink))',
        color: 'var(--panel)',
        opacity: o,
        transform: `translateY(${(1 - o) * 6}px)`,
        boxShadow: '0 10px 24px rgb(0 0 0 / calc(var(--sh) * 1.2))',
      }}
    >
      {children}
    </span>
  );
}
