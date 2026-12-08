'use client';

import { useEffect, useRef, useState } from 'react';

const SLIDE_DURATION = 6000;
const UPDATE_INTERVAL = 50;
const SWIPE_THRESHOLD = 40;

/* ── Custom Styles for Animations ────────────────────────────────────────── */
const styles = `
  @keyframes slideUpFade {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-slide-up-fade {
    animation: slideUpFade 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes subtleFadeIn {
    from { opacity: 0; transform: scale(0.985); }
    to { opacity: 1; transform: scale(1); }
  }
  .animate-subtle-fade {
    animation: subtleFadeIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes scanSweep {
    0%   { transform: translateY(6%);  }
    46%  { transform: translateY(80%); }
    54%  { transform: translateY(80%); }
    100% { transform: translateY(6%);  }
  }
  .animate-scan-sweep {
    animation: scanSweep 4.2s cubic-bezier(0.37, 0, 0.63, 1) infinite;
    will-change: transform;
  }
`;

/* ── Step Visual Mockups (live animated, mirrors the actual product) ────── */

const ALL_ACCOUNTS = [
  { domain: 'wonka.com', name: 'Wonka Industries', cat: 'CPG · Global · Confectionery', tech: 71, signals: 3, tags: ['Funding', 'M&A'] },
  { domain: 'hooli.com', name: 'Hooli', cat: 'Consumer Tech · Global · Search', tech: 73, signals: 2, tags: ['Scaling', 'Hiring'] },
  { domain: 'initech.io', name: 'Initech Systems', cat: 'FinTech · North America · Payments', tech: 68, signals: 3, tags: ['Funding', 'Hiring'] },
  { domain: 'northwind.io', name: 'Northwind Analytics', cat: 'SaaS · North America · Analytics', tech: 66, signals: 2, tags: ['Hiring', 'Scaling'] },
  { domain: 'globex.com', name: 'Globex Cloud', cat: 'SaaS · Europe · Cloud Infra', tech: 62, signals: 2, tags: ['Scaling', 'Product'] },
  { domain: 'umbrellahealth.com', name: 'Umbrella Health', cat: 'HealthTech · North America · Telemedicine', tech: 61, signals: 2, tags: ['Scaling', 'Funding'] },
];

function BrandLogo({ domain, size = 28 }: { domain: string; size?: number }) {
  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=${size * 2}`}
      alt=""
      className="rounded-md bg-slate-100 dark:bg-white/10"
      style={{ width: size, height: size }}
    />
  );
}

const ALL_FILTERS = [
  ['SaaS & B2B', 'North America', 'Series B+', 'High Priority'],
  ['FinTech', 'Global', 'Series A+', 'Good Fit'],
  ['HealthTech', 'Europe', 'Scaling', 'Enterprise'],
];

/* Step 1: Account Explorer — live cycling accounts + filters */
function DiscoverVisual() {
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCycle(c => c + 1), 3000);
    return () => clearInterval(t);
  }, []);

  const filterSet = ALL_FILTERS[cycle % ALL_FILTERS.length];
  const startIdx = (cycle * 2) % ALL_ACCOUNTS.length;
  const cards = [0, 1, 2].map(j => ALL_ACCOUNTS[(startIdx + j) % ALL_ACCOUNTS.length]);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
      {/* Search bar with typing effect */}
      <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 shadow-sm">
        <svg className="h-4 w-4 flex-shrink-0 text-gray-400" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="font-sans text-[12px] text-gray-400">Search accounts, company, industry...</span>
        <span className="w-px h-4 bg-[rgb(var(--ember-500))] animate-pulse ml-auto" />
      </div>

      {/* Filter pills — animate in/out */}
      <div className="flex flex-wrap gap-1.5 min-h-[28px]">
        {filterSet.map((f, i) => (
          <span key={`${cycle}-${f}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium border transition-all duration-500 ${
              i < 2 ? 'border-[rgb(var(--ember-500))]/30 bg-[rgb(var(--ember-500))]/5 text-[rgb(var(--ember-500))]' : 'border-gray-200 bg-white text-gray-500'
            }`}
            style={{ animation: 'slideUpFade 0.4s ease forwards', animationDelay: `${i * 80}ms` }}>
            {f} {i < 2 && <span className="opacity-50">×</span>}
          </span>
        ))}
      </div>

      {/* Account cards — cycle with slide animation */}
      {cards.map((a, idx) => (
        <div key={`${cycle}-${a.name}`}
          className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm"
          style={{ animation: 'slideUpFade 0.45s ease forwards', animationDelay: `${200 + idx * 100}ms`, opacity: 0 }}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <BrandLogo domain={a.domain} size={28} />
              <span className="text-[13px] font-bold text-gray-900">{a.name}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[9px] font-bold">{a.tech} score</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[9px] font-bold">{a.signals} signal{a.signals > 1 ? 's' : ''}</span>
            </div>
            <div className="flex gap-1">
              {a.tags.map(t => (
                <span key={t} className="px-1.5 py-0.5 rounded bg-gray-100 text-[8px] font-semibold text-gray-500">{t}</span>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-gray-400 ml-9">{a.cat}</p>
        </div>
      ))}
    </div>
  );
}

/* Step 2: Live signal feed — signals slide in from top one by one, loop */
const ALL_SIGNALS = [
  { domain: 'wonka.com', label: 'Raised $60M Series C', brand: 'Wonka Industries', type: 'Funding', color: 'rgb(var(--ember-500))' },
  { domain: 'umbrellahealth.com', label: 'Expanded into 12 new states', brand: 'Umbrella Health', type: 'Scaling', color: '#1A9A82' },
  { domain: 'piedpiper.com', label: 'Acquired an analytics startup', brand: 'Pied Piper', type: 'M&A', color: '#7C3AED' },
  { domain: 'northwind.io', label: 'Hiring 30+ across GTM', brand: 'Northwind Analytics', type: 'Hiring', color: '#2563EB' },
  { domain: 'soylent.co', label: 'Raised $45M Series D', brand: 'Soylent Foods', type: 'Funding', color: 'rgb(var(--ember-500))' },
  { domain: 'hooli.com', label: 'Scaling data-center footprint', brand: 'Hooli', type: 'Scaling', color: '#1A9A82' },
  { domain: 'initech.io', label: 'Shipped a new payments product', brand: 'Initech Systems', type: 'Product', color: '#7C3AED' },
  { domain: 'globex.com', label: 'Expanding across Europe', brand: 'Globex Cloud', type: 'Scaling', color: '#2563EB' },
];

function SignalsVisual() {
  const [offset, setOffset] = useState(0);
  const [count, setCount] = useState(284);

  useEffect(() => {
    const t = setInterval(() => {
      setOffset(o => o + 1);
      setCount(c => c + 1);
    }, 2200);
    return () => clearInterval(t);
  }, []);

  const visible = [0, 1, 2, 3].map(j => ALL_SIGNALS[(offset + j) % ALL_SIGNALS.length]);
  const times = ['Just now', '2m ago', '18m ago', '1h ago'];

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[12px] font-bold text-gray-700">Live Signals</span>
        <span className="flex items-center gap-1.5 text-[10px] text-gray-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {count} today
        </span>
      </div>

      {visible.map((s, i) => (
        <div key={`${offset}-${i}`} className="relative"
          style={{ animation: 'slideUpFade 0.4s ease forwards', animationDelay: `${i * 60}ms`, opacity: 0 }}>
          <div className={`flex items-center gap-3 rounded-xl border bg-white p-3 shadow-sm transition-all duration-300 ${
            i === 0 ? 'border-[rgb(var(--ember-500))]/20 ring-1 ring-[rgb(var(--ember-500))]/10' : 'border-gray-100'
          }`}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-100 bg-gray-50 flex-shrink-0">
              <BrandLogo domain={s.domain} size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-gray-900 leading-tight">{s.label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{s.brand} · {times[i]}</p>
            </div>
            <span className="rounded-md border px-1.5 py-0.5 text-[9px] font-bold flex-shrink-0"
              style={{ backgroundColor: `${s.color}10`, color: s.color, borderColor: `${s.color}20` }}>
              {s.type}
            </span>
          </div>
          {i < 3 && <div className="absolute -bottom-2.5 left-[28px] z-0 h-3 w-px border-l border-dashed border-gray-300" />}
        </div>
      ))}
    </div>
  );
}

/* Step 3: Tech detection + scoring — live tech tags appearing, score counting */
const ALL_TECH = ['Funding', 'Hiring', 'Scaling', 'M&A', 'Product Launch', 'Expansion', 'Leadership', 'Partnership', 'Firing', 'Restructure', 'Fundraise', 'New Market'];

function TimingVisual() {
  const [visibleTech, setVisibleTech] = useState(0);
  const [score, setScore] = useState(0);
  const [showWindow, setShowWindow] = useState(false);

  useEffect(() => {
    // Animate tech tags appearing one by one
    const techTimer = setInterval(() => {
      setVisibleTech(v => {
        if (v >= 8) return 8;
        return v + 1;
      });
    }, 350);

    // Animate score counting up
    const scoreTimer = setInterval(() => {
      setScore(s => {
        if (s >= 92) return 92;
        return s + 3;
      });
    }, 80);

    // Show buying window after tech + score done
    const windowTimer = setTimeout(() => setShowWindow(true), 3500);

    // Reset loop
    const resetTimer = setTimeout(() => {
      setVisibleTech(0);
      setScore(0);
      setShowWindow(false);
    }, 6000);

    return () => {
      clearInterval(techTimer);
      clearInterval(scoreTimer);
      clearTimeout(windowTimer);
      clearTimeout(resetTimer);
    };
  }, [visibleTech === 0 && score === 0 ? 0 : 1]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-trigger the loop
  useEffect(() => {
    if (visibleTech === 0 && score === 0 && !showWindow) {
      const t = setTimeout(() => setVisibleTech(1), 400);
      return () => clearTimeout(t);
    }
  }, [visibleTech, score, showWindow]);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-md">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <BrandLogo domain="wonka.com" size={40} />
            <div>
              <p className="text-[14px] font-bold text-gray-900">Wonka Industries</p>
              <p className="text-[11px] text-gray-400">CPG · Global · Confectionery</p>
            </div>
          </div>
          <span className="rounded-lg border border-[rgb(var(--ember-500))]/20 bg-[rgb(var(--ember-500))]/10 px-2.5 py-1 font-mono text-[15px] font-bold text-[rgb(var(--ember-500))] tabular-nums transition-all">
            {Math.min(score, 92)}
          </span>
        </div>

        {/* Score bar */}
        <div className="h-2 overflow-hidden rounded-full bg-gray-100 mb-3">
          <div className="h-full rounded-full bg-gradient-to-r from-[#e87f58] to-[rgb(var(--ember-500))] transition-all duration-300 ease-out" style={{ width: `${Math.min(score, 92)}%` }} />
        </div>

        {/* Detail pills */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {['6.8M MAU', 'Series C', 'Scaling', 'Hiring across GTM'].map((p, i) => (
            <span key={p} className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[9px] font-medium transition-all duration-300 ${
              i === 2 ? 'border-green-200 bg-green-50 text-green-600' :
              i === 3 ? 'border-amber-200 bg-amber-50 text-amber-600' :
              'border-gray-200 bg-gray-50 text-gray-600'
            }`} style={{ opacity: i < visibleTech / 2 ? 1 : 0.3, transition: 'opacity 0.3s ease' }}>{p}</span>
          ))}
        </div>

        {/* Tech stack — tags appear one by one */}
        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Signals Detected</p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_TECH.slice(0, 8).map((t, i) => (
            <span key={t}
              className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-[9px] font-semibold text-gray-600 transition-all duration-300"
              style={{
                opacity: i < visibleTech ? 1 : 0,
                transform: i < visibleTech ? 'scale(1)' : 'scale(0.8)',
                transition: `opacity 0.3s ease ${i * 50}ms, transform 0.3s ease ${i * 50}ms`,
              }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Buying window — slides in after analysis */}
      <div className="flex flex-col items-center gap-1.5" style={{ opacity: showWindow ? 1 : 0, transform: showWindow ? 'translateY(0)' : 'translateY(8px)', transition: 'all 0.5s ease' }}>
        <div className="h-5 w-px border-l-2 border-dashed border-[rgb(var(--ember-500))]/40" />
        <div className="flex items-center gap-2 rounded-full border border-[rgb(var(--ember-500))]/20 bg-[rgb(var(--ember-500))]/10 px-4 py-2 shadow-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[rgb(var(--ember-500))] shadow-[0_0_8px_rgb(var(--ember-500))]" />
          <span className="text-[12px] font-semibold text-[rgb(var(--ember-500))]">Prime buying window — reach out now</span>
        </div>
      </div>
    </div>
  );
}

/* Step 4: Watchlist + export — live sync progress animation */
function DealVisual() {
  const [synced, setSynced] = useState(0);
  const [phase, setPhase] = useState<'list' | 'syncing' | 'done'>('list');

  useEffect(() => {
    // Phase 1: Show list
    const t1 = setTimeout(() => setPhase('syncing'), 1500);
    // Phase 2: Sync progress
    const t2 = setTimeout(() => {
      const interval = setInterval(() => {
        setSynced(s => {
          if (s >= 12) { clearInterval(interval); return 12; }
          return s + 1;
        });
      }, 150);
      return () => clearInterval(interval);
    }, 1800);
    // Phase 3: Done
    const t3 = setTimeout(() => setPhase('done'), 4000);
    // Reset loop
    const t4 = setTimeout(() => {
      setPhase('list');
      setSynced(0);
    }, 6500);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [phase === 'list' && synced === 0 ? 0 : 1]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-trigger loop
  useEffect(() => {
    if (phase === 'list' && synced === 0) {
      const t = setTimeout(() => setPhase('list'), 200);
      return () => clearTimeout(t);
    }
  }, [phase, synced]);

  const accounts = [
    { domain: 'wonka.com', n: 'Wonka Industries', s: 92 },
    { domain: 'northwind.io', n: 'Northwind Analytics', s: 85 },
    { domain: 'umbrellahealth.com', n: 'Umbrella Health', s: 94 },
  ];

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-bold text-gray-800">High-Intent Accounts</span>
          <span className="text-[10px] text-gray-400 font-medium">12 accounts</span>
        </div>

        {accounts.map((a, idx) => (
          <div key={a.n} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-2.5">
              <BrandLogo domain={a.domain} size={28} />
              <span className="text-[12px] font-semibold text-gray-800">{a.n}</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Sync checkmark animates in */}
              <svg className="w-3.5 h-3.5 transition-all duration-300"
                style={{ opacity: synced > idx ? 1 : 0, transform: synced > idx ? 'scale(1)' : 'scale(0)' }}
                viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" fill="#10B981" />
                <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-[12px] font-bold font-mono text-[rgb(var(--ember-500))]">{a.s}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Action buttons — CRM button shows progress */}
      <div className="flex gap-2">
        <div className="flex-1 relative overflow-hidden flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[rgb(var(--ember-500))] text-white shadow-md">
          {/* Progress bar inside button */}
          {phase === 'syncing' && (
            <div className="absolute inset-y-0 left-0 bg-white/20 transition-all duration-300 ease-out" style={{ width: `${(synced / 12) * 100}%` }} />
          )}
          <span className="relative text-[11px] font-bold">
            {phase === 'syncing' ? `Adding ${synced}/12...` : phase === 'done' ? '✓ Added!' : 'Add to Campaign'}
          </span>
        </div>
        <div className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm">
          <span className="text-[11px] font-bold">Download CSV</span>
        </div>
      </div>

      {/* Success banner — slides in when done */}
      <div className="flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 shadow-sm mx-auto transition-all duration-500"
        style={{ opacity: phase === 'done' ? 1 : 0, transform: phase === 'done' ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.95)' }}>
        <svg className="h-3.5 w-3.5 text-emerald-500" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[12px] font-bold text-emerald-600">12 accounts added to campaign</span>
      </div>
    </div>
  );
}

/* ── Steps Data ──────────────────────────────────────────────────────────── */
const STEPS = [
  {
    number: '01',
    title: 'Find accounts that match your ICP',
    desc: 'Filter by category, geography, funding stage, employee size, business motion — whatever matters to your team. No more guessing from LinkedIn.',
    Visual: DiscoverVisual,
  },
  {
    number: '02',
    title: 'Spot buying signals before competitors',
    desc: 'An account just raised a Series C? Expanding into new markets? Hiring across GTM? You\'ll know within hours, not weeks.',
    Visual: SignalsVisual,
  },
  {
    number: '03',
    title: 'Score and prioritize accounts dynamically',
    desc: 'Every account gets a live score from funding, hiring, scaling, M&A and market signals. Focus on the ones most likely to buy right now.',
    Visual: TimingVisual,
  },
  {
    number: '04',
    title: 'Launch intelligence-led outbound',
    desc: 'Generate AI-assisted campaigns from account intelligence — the right personas, angles, and messaging. Your team reaches out with context, not cold intros.',
    Visual: DealVisual,
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [autoplay, setAutoplay] = useState(true); // false once the reader takes over
  const [paused, setPaused] = useState(false);    // pointer or focus is inside
  const [hidden, setHidden] = useState(false);    // tab is in the background
  const [reduced, setReduced] = useState(false);  // prefers-reduced-motion
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  /**
   * Any deliberate selection stops the carousel for good. Auto-advance that
   * yanks the panel away while someone is reading is the main complaint with
   * this pattern, and WCAG 2.2.2 wants a way to halt it — taking control IS
   * that mechanism, alongside the hover/focus pause below.
   */
  const select = (i: number) => {
    setActiveStep(i);
    setProgress(0);
    setAutoplay(false);
  };

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const running = autoplay && !paused && !hidden && !reduced;

  useEffect(() => {
    if (!running) return;
    const slideStart = Date.now();

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - slideStart;
      setProgress(Math.min(100, (elapsed / SLIDE_DURATION) * 100));

      if (elapsed >= SLIDE_DURATION) {
        setActiveStep((curr) => (curr + 1) % STEPS.length);
        setProgress(0);
      }
    }, UPDATE_INTERVAL);

    return () => window.clearInterval(timer);
  }, [activeStep, running]);

  /** Roving arrow-key navigation, as a vertical tablist is expected to have. */
  const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const next = (activeStep + delta + STEPS.length) % STEPS.length;
    select(next);
    tabsRef.current[next]?.focus();
  };

  const onTouchStart: React.TouchEventHandler<HTMLDivElement> = (event) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd: React.TouchEventHandler<HTMLDivElement> = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (!start) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD) return;
    if (Math.abs(deltaX) <= Math.abs(deltaY)) return;

    select((activeStep + (deltaX < 0 ? 1 : -1) + STEPS.length) % STEPS.length);
  };

  const currentData = STEPS[activeStep];
  const ActiveVisual = currentData.Visual;

  return (
    <section className="w-full bg-slate-100 px-4 py-20 font-sans dark:bg-slate-950 sm:px-6 sm:py-24 md:px-10 lg:px-16">
      <style>{styles}</style>

      <div className="mx-auto w-full max-w-[1240px]">
        <div className="mx-auto mb-12 max-w-3xl text-center lg:mb-16">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-500">How it works</p>
          <h2 className="font-display font-[300] mt-4 text-[clamp(30px,3.5vw,48px)] leading-[1.08] tracking-[-0.025em] text-slate-900 dark:text-white">
            From cold list to closed deal in 4 steps
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-slate-500 dark:text-slate-400 sm:text-[18px]">
            Most sales teams waste weeks researching accounts. Here&rsquo;s how our customers cut that to minutes.
          </p>
        </div>

        <div
          className="rounded-[18px] border border-slate-200 bg-slate-50 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.06)]
                     dark:border-white/[0.08] dark:bg-white/[0.02] dark:shadow-[0_12px_40px_rgba(0,0,0,0.35)]
                     sm:rounded-[28px] sm:p-5 md:p-6 lg:p-7"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          style={{ touchAction: 'pan-y' }}
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-stretch md:gap-8">
            {/* ── Step rail. All four are visible at once: the sequence IS the
                   message, and a carousel that shows one at a time hides it. */}
            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="How it works"
              onKeyDown={onKeyDown}
              className="flex w-full flex-col md:w-1/2 md:justify-center"
            >
              {STEPS.map((s, i) => {
                const active = i === activeStep;
                return (
                  <button
                    key={s.number}
                    type="button"
                    ref={(el) => { tabsRef.current[i] = el; }}
                    role="tab"
                    id={`hiw-tab-${i}`}
                    aria-selected={active}
                    aria-controls="hiw-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(i)}
                    className={[
                      'group w-full border-l-2 py-4 pl-4 pr-2 text-left transition-colors duration-300 sm:pl-5',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2',
                      'focus-visible:ring-offset-slate-50 dark:focus-visible:ring-offset-[#0D0D0C]',
                      active
                        ? 'border-ember-500'
                        : 'border-slate-200 hover:border-slate-300 dark:border-white/[0.10] dark:hover:border-white/25',
                    ].join(' ')}
                  >
                    <span className="flex items-baseline gap-3">
                      <span
                        className={`w-[22px] flex-shrink-0 font-mono text-[13px] font-medium tabular-nums transition-colors duration-300 ${
                          active ? 'text-ember-500' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {s.number}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[17px] font-semibold leading-[1.3] tracking-[-0.01em] transition-colors duration-300 sm:text-[19px] ${
                            active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {s.title}
                        </span>

                        {/* 0fr → 1fr animates the height open without ever
                            measuring it — no refs, no layout thrash. */}
                        <span
                          className={`grid transition-[grid-template-rows] duration-500 ease-out ${
                            active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                          }`}
                        >
                          <span className="overflow-hidden">
                            <span className="block pt-2 text-[14.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                              {s.desc}
                            </span>

                            {autoplay && (
                              <span className="mt-3.5 block h-[3px] w-full max-w-[220px] overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <span
                                  className="block h-full rounded-full bg-ember-500 transition-[width] duration-75 ease-linear"
                                  style={{ width: `${active ? progress : 0}%` }}
                                />
                              </span>
                            )}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ── Visual ─────────────────────────────────────────────────── */}
            <div
              id="hiw-panel"
              role="tabpanel"
              aria-labelledby={`hiw-tab-${activeStep}`}
              className="relative flex h-[280px] w-full flex-shrink-0 items-center justify-center overflow-hidden
                         rounded-[16px] border border-slate-200 bg-white p-3 shadow-[0_10px_28px_rgba(15,23,42,0.08)]
                         dark:border-white/[0.08] dark:bg-[#0F0E0C] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]
                         sm:h-[340px] sm:rounded-[24px] sm:p-5 md:h-[420px] md:w-1/2 lg:h-[460px] lg:p-6"
            >
              <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_75%_30%,rgb(var(--ember-500)/0.07),transparent_45%),linear-gradient(to_bottom,rgba(248,250,252,0.6),rgba(255,255,255,0.2))] dark:bg-[radial-gradient(circle_at_75%_30%,rgba(242,132,28,0.10),transparent_45%)]" />
              <div key={activeStep} className="relative z-10 flex h-full w-full animate-subtle-fade items-center justify-center">
                <ActiveVisual />
              </div>
              <div className="pointer-events-none absolute right-4 top-4 z-20">
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-slate-400 dark:border-white/[0.10] dark:bg-white/[0.04] dark:text-slate-500">
                  {currentData.number} / 04
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
