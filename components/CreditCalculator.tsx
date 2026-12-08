'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, Minus, Plus, Radar, Sparkles, UserRound } from 'lucide-react';

import { BOOK_DEMO_HREF, startFreeHref } from '@/lib/site';
import { COMPANIES_PER_SCORING_CREDIT, CREDIT_COSTS, CREDIT_PACKS, LOOKALIKE_CREDITS_PER_1000, PLANS, lookalikeCredits, recommendPlan, scoringCredits } from '@/lib/pricing';

/**
 * Pricing calculator.
 *
 * Left: inputs grouped the way the product is organised — Research, Contacts,
 * Signals — each with a stepper, an exact number and a slider, and a live
 * credit subtotal per group. Right: a sticky estimate card — the total counts
 * to its new value, a donut shows where the credits go, a plan meter places
 * the estimate against each plan's monthly credits, and the recommendation is
 * the cheapest plan (alone or with 1–2 credit packs of any size) that covers it. Any
 * Signals use makes Growth the minimum. Always estimates monthly use.
 */

type FieldKey = 'lookalikes' | 'companies' | 'standardFields' | 'deepFields' | 'emails' | 'phones' | 'exports' | 'accounts';
type Field = { key: FieldKey; label: string; helper: string; initial: number; max: number; step: number };

const GROUPS: { id: string; title: string; icon: typeof Building2; fields: Field[] }[] = [
  {
    id: 'research',
    title: 'Research',
    icon: Building2,
    fields: [
      { key: 'lookalikes', label: 'Look-alike companies found each month', helper: `${LOOKALIKE_CREDITS_PER_1000} credits per 1,000 companies, rounded up. Previews are free`, initial: 0, max: 50000, step: 500 },
      { key: 'companies', label: 'Companies to research each month', helper: `Company Fit scoring: 1 credit per ${COMPANIES_PER_SCORING_CREDIT} companies`, initial: 1000, max: 10000, step: 100 },
      { key: 'standardFields', label: 'Standard fields per company', helper: 'Category, funding, tech stack: 1 credit each', initial: 0, max: 10, step: 1 },
      { key: 'deepFields', label: 'Deep-research fields per company', helper: 'Store count, MAU and similar: 3 credits each', initial: 0, max: 5, step: 1 },
    ],
  },
  {
    id: 'contacts',
    title: 'Contacts',
    icon: UserRound,
    fields: [
      { key: 'emails', label: 'Work emails', helper: `${CREDIT_COSTS.email} credit${CREDIT_COSTS.email === 1 ? '' : 's'} each, only when found`, initial: 600, max: 5000, step: 50 },
      { key: 'phones', label: 'Phone numbers', helper: `${CREDIT_COSTS.phone} credits each, only when found`, initial: 60, max: 1000, step: 10 },
      { key: 'exports', label: 'People exported without an email or phone', helper: '1 credit each, once', initial: 0, max: 5000, step: 50 },
    ],
  },
  {
    id: 'signals',
    title: 'Signals',
    icon: Radar,
    fields: [{ key: 'accounts', label: 'Accounts to monitor for signals', helper: '5 credits per account per month (Growth and above)', initial: 0, max: 2000, step: 50 }],
  },
];
const FIELDS = GROUPS.flatMap((g) => g.fields);

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/** Eases a displayed number toward `value` (instant under reduced motion). */
function useTween(value: number, ms = 450) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const v = a + (value - a) * (1 - Math.pow(1 - p, 3));
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

function Stepper({ f, value, set }: { f: Field; value: number; set: (n: number) => void }) {
  const pct = Math.min(100, (value / f.max) * 100);
  const btn =
    'grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border border-slate-200 bg-pure text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500/40 disabled:opacity-40 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:text-white';
  return (
    <div className="py-4 first:pt-1 last:pb-1">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <label htmlFor={`calc-${f.key}`} className="block text-[14.5px] font-semibold text-slate-900 dark:text-white">
            {f.label}
          </label>
          <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">{f.helper}</p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1.5">
          <button type="button" aria-label={`Decrease ${f.label}`} className={btn} disabled={value <= 0} onClick={() => set(value - f.step)}>
            <Minus size={14} />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={value}
            aria-label={`${f.label} (exact value)`}
            onChange={(e) => set(Number(e.target.value))}
            className="h-8 w-[76px] rounded-lg border border-slate-200 bg-sand-50 px-2 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-[14px] font-semibold tabular-nums text-slate-900
                       focus:border-ember-500 focus:outline-none focus:ring-2 focus:ring-ember-500/30
                       dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white"
          />
          <button type="button" aria-label={`Increase ${f.label}`} className={btn} onClick={() => set(value + f.step)}>
            <Plus size={14} />
          </button>
        </div>
      </div>
      <input
        id={`calc-${f.key}`}
        type="range"
        min={0}
        max={f.max}
        step={f.step}
        value={Math.min(value, f.max)}
        onChange={(e) => set(Number(e.target.value))}
        style={{ backgroundSize: `${pct}% 100%` }}
        className="mt-3.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-sand-200 bg-gradient-to-r from-ember-400 to-ember-500 bg-no-repeat dark:bg-white/[0.08]
                   [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-ember-500 [&::-moz-range-thumb]:bg-pure
                   [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-ember-500 [&::-webkit-slider-thumb]:bg-pure
                   [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgb(var(--ember-500)/0.35)] [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110"
      />
      <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
        <span>0</span>
        <span>{fmt(f.max)}+</span>
      </div>
    </div>
  );
}

/* Donut of where the credits go. Colours are literal so they show in SVG. */
function Donut({ parts, total, label }: { parts: { label: string; value: number; color: string }[]; total: number; label: string }) {
  const size = 148;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-sand-200 dark:stroke-white/[0.08]" />
        {total > 0 &&
          parts.map((p) => {
            const len = (p.value / total) * c;
            const seg = (
              <circle
                key={p.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                strokeWidth={stroke}
                stroke={p.color}
                strokeDasharray={`${Math.max(0, len - (len > 4 ? 2 : 0))} ${c}`}
                strokeDashoffset={-acc}
                className="transition-[stroke-dasharray,stroke-dashoffset] duration-500 ease-out"
              />
            );
            acc += len;
            return seg;
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">Plan</span>
        <span className="mt-0.5 font-display text-[20px] font-medium leading-none text-slate-900 dark:text-white">{label}</span>
      </div>
    </div>
  );
}

export default function CreditCalculator() {
  const [values, setValues] = useState<Record<FieldKey, number>>(() => Object.fromEntries(FIELDS.map((f) => [f.key, f.initial])) as Record<FieldKey, number>);
  const set = (key: FieldKey, n: number) => setValues((v) => ({ ...v, [key]: Math.max(0, Math.floor(n || 0)) }));

  const parts = [
    { label: 'Look-alike companies', group: 'research', value: lookalikeCredits(values.lookalikes), color: 'rgb(var(--ember-700))' },
    { label: 'Company Fit scoring', group: 'research', value: scoringCredits(values.companies), color: 'rgb(var(--ember-500))' },
    { label: 'Standard fields', group: 'research', value: values.companies * values.standardFields * CREDIT_COSTS.standardField, color: 'rgb(var(--ember-300))' },
    { label: 'Deep-research fields', group: 'research', value: values.companies * values.deepFields * CREDIT_COSTS.deepField, color: 'rgb(var(--ember-200))' },
    { label: 'Work emails', group: 'contacts', value: values.emails * CREDIT_COSTS.email, color: '#343330' },
    { label: 'Phone numbers', group: 'contacts', value: values.phones * CREDIT_COSTS.phone, color: '#9A978F' },
    { label: 'Exports', group: 'contacts', value: values.exports * CREDIT_COSTS.exportPerson, color: '#C2C0BA' },
    { label: 'Signal monitoring', group: 'signals', value: values.accounts * CREDIT_COSTS.signalAccount, color: '#10B981' },
  ];
  const total = parts.reduce((s, p) => s + p.value, 0);
  const groupTotal = (id: string) => parts.filter((p) => p.group === id).reduce((s, p) => s + p.value, 0);
  const rec = recommendPlan(total, values.accounts > 0);
  const option = rec.kind === 'plan' ? rec : null;
  // e.g. "5,000-credit pack" or "2,500 + 10,000-credit packs"
  const packLabel = (sizes: number[]) => `${sizes.map((n) => fmt(n)).join(' + ')}-credit pack${sizes.length === 1 ? '' : 's'}`;
  const recLabel = rec.kind === 'none' ? '—' : rec.plan.name;
  const usedPct = option ? Math.min(100, Math.round((total / option.credits) * 100)) : 0;
  const shownTotal = useTween(total);

  // Plan meter: monthly plans on one scale, with the estimate marked.
  const tiers = PLANS.filter((p) => p.monthlyCredits);
  const scaleMax = Math.max(25000, total * 1.08);
  const mark = Math.min(100, (total / scaleMax) * 100);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
      {/* ── Inputs ── */}
      <div className="space-y-4">
        {GROUPS.map((g) => {
          const Icon = g.icon;
          return (
            <section
              key={g.id}
              className="rounded-2xl border border-slate-200 bg-pure px-5 py-4 shadow-[0_18px_44px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-[0_18px_44px_rgba(0,0,0,0.45)] sm:px-6"
            >
              <header className="flex items-center gap-3 border-b border-slate-100 pb-3 dark:border-white/[0.06]">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-ember-500/10 text-ember-600 dark:text-ember-400">
                  <Icon size={16} />
                </span>
                <h3 className="flex-1 text-[15px] font-[400] text-slate-900 dark:text-white">{g.title}</h3>
                <span className="rounded-full bg-sand-100 px-2.5 py-1 text-[12px] font-semibold tabular-nums text-slate-700 dark:bg-white/[0.05] dark:text-slate-300">
                  {fmt(groupTotal(g.id))} credits
                </span>
              </header>
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {g.fields.map((f) => (
                  <Stepper key={f.key} f={f} value={values[f.key]} set={(n) => set(f.key, n)} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* ── Estimate ── */}
      <aside
        aria-live="polite"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-pure shadow-[0_24px_60px_rgba(15,23,42,0.10)] dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] lg:sticky lg:top-24"
      >
        <div className="relative border-b border-slate-100 px-6 py-5 dark:border-white/[0.06]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_100%_0%,rgb(var(--ember-500)/0.10),transparent_70%)]" />
          <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-ember-500 dark:text-ember-400">Your monthly estimate</p>
          <p className="relative mt-2 flex items-baseline gap-2">
            <span className="font-display text-[52px] font-medium leading-none tracking-[-0.03em] tabular-nums text-slate-900 dark:text-white">{fmt(shownTotal)}</span>
            <span className="text-[14px] text-slate-500 dark:text-slate-400">credits / month</span>
          </p>
        </div>

        {/* breakdown */}
        <div className="flex flex-col items-center gap-5 px-6 py-5 sm:flex-row sm:items-center">
          <Donut parts={parts} total={total} label={recLabel} />
          <ul className="w-full space-y-1.5 text-[12.5px]">
            {parts.map((p) => {
              const share = total > 0 ? Math.round((p.value / total) * 100) : 0;
              return (
                <li key={p.label} className={`flex items-center gap-2 transition-opacity duration-300 ${p.value === 0 ? 'opacity-40' : ''}`}>
                  <span aria-hidden="true" className="h-2.5 w-2.5 flex-shrink-0 rounded-sm" style={{ background: p.color }} />
                  <span className="flex-1 truncate text-slate-600 dark:text-slate-300">{p.label}</span>
                  <span className="tabular-nums font-semibold text-slate-900 dark:text-white">{fmt(p.value)}</span>
                  <span className="w-9 text-right tabular-nums text-slate-400">{share}%</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* plan meter */}
        <div className="border-t border-slate-100 px-6 py-5 dark:border-white/[0.06]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">Where you land</p>
          <div className="relative mt-8 h-2.5 rounded-full bg-sand-200 dark:bg-white/[0.08]">
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-ember-300 to-ember-500 transition-[width] duration-500 ease-out" style={{ width: `${mark}%` }} />
            {tiers.map((p) => {
              const x = ((p.monthlyCredits ?? 0) / scaleMax) * 100;
              const covered = total <= (p.monthlyCredits ?? 0);
              return (
                <span key={p.id} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%` }}>
                  <span className={`block h-4 w-[2px] rounded-full ${covered ? 'bg-slate-400 dark:bg-white/40' : 'bg-slate-900 dark:bg-white'}`} />
                  <span className="absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap text-center text-[10.5px] leading-tight text-slate-500 dark:text-slate-400">
                    <span className="block font-semibold text-slate-700 dark:text-slate-200">{p.name}</span>
                    {fmt(p.monthlyCredits ?? 0)}
                  </span>
                </span>
              );
            })}
            <span className="absolute -top-7 -translate-x-1/2 transition-[left] duration-500 ease-out" style={{ left: `${mark}%` }}>
              <span className="block whitespace-nowrap rounded-md bg-ember-600 px-1.5 py-0.5 text-[10.5px] font-semibold text-pure">You</span>
              <span className="mx-auto block h-0 w-0 border-x-[4px] border-t-[4px] border-x-transparent border-t-slate-900 dark:border-t-white" />
            </span>
          </div>
          <div className="h-9" />
        </div>

        {/* recommendation */}
        <div className="border-t border-slate-100 bg-sand-50 px-6 py-5 dark:border-white/[0.06] dark:bg-white/[0.02]">
          {rec.kind === 'none' ? (
            <p className="text-[14px] text-slate-600 dark:text-slate-300">Enter your expected monthly work to see a recommendation.</p>
          ) : rec.kind === 'enterprise' ? (
            <>
              <p className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white">
                <Sparkles size={15} className="text-ember-500" /> Recommended: Enterprise
              </p>
              <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-400">More than our monthly plans cover. We’ll size annual credits with you.</p>
              <Link href={BOOK_DEMO_HREF} className={`${BUTTON} mt-4`}>
                Talk to sales
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </>
          ) : option ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">Recommended</p>
                  <p className="mt-1 text-[17px] font-semibold text-slate-900 dark:text-white">
                    {option.plan.name}
                    {option.packs ? <span className="text-slate-500 dark:text-slate-400"> + {packLabel(option.packSizes)}</span> : null}
                  </p>
                </div>
                <p className="text-right">
                  <span className="font-display text-[28px] font-medium leading-none text-slate-900 dark:text-white">${fmt(option.price)}</span>
                  <span className="block text-[11.5px] text-slate-500 dark:text-slate-400">{option.packs ? 'this month' : 'per month'}</span>
                </p>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-[12px] text-slate-500 dark:text-slate-400">
                  <span>Uses {usedPct}% of {fmt(option.credits)} credits</span>
                  <span className="tabular-nums">{fmt(Math.max(0, option.credits - total))} left</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand-200 dark:bg-white/[0.08]">
                  <div className="h-full rounded-full bg-ember-500 transition-[width] duration-500 ease-out" style={{ width: `${usedPct}%` }} />
                </div>
              </div>
              {option.packs && option.next ? (
                <p className="mt-3 text-[12.5px] text-slate-600 dark:text-slate-400">Needing this every month? {option.next.name} gives you more credits.</p>
              ) : null}
              {values.accounts > 0 && option.plan.id === 'growth' ? <p className="mt-1.5 text-[12px] text-slate-500 dark:text-slate-500">Signals need Growth or above.</p> : null}
              <a href={startFreeHref(option.plan.id)} className={`${BUTTON} mt-4`}>
                Start with {option.plan.name}
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </a>
              {option.packs ? (
                <p className="mt-3 text-center text-[11.5px] text-slate-500 dark:text-slate-500">
                  Credit packs from {fmt(CREDIT_PACKS[0].credits)} credits for ${CREDIT_PACKS[0].price} up to {fmt(CREDIT_PACKS[CREDIT_PACKS.length - 1].credits)} for ${CREDIT_PACKS[CREDIT_PACKS.length - 1].price}, on paid plans.
                </p>
              ) : null}
            </>
          ) : null}
        </div>
      </aside>
    </div>
  );
}

const BUTTON =
  'group flex w-full items-center justify-center gap-2 rounded-full bg-ember-600 px-5 py-3.5 text-[14.5px] font-semibold text-pure transition-all duration-200 ' +
  'shadow-[0_4px_14px_rgb(var(--ember-700)/0.25)] hover:bg-ember-700 hover:shadow-[0_6px_20px_rgb(var(--ember-700)/0.3)] ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-300';
