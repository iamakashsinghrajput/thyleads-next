import { H1, H2, LEAD } from '@/components/type';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowDownToLine,
  Bell,
  CalendarClock,
  Check,
  Coins,
  FileSearch,
  Gift,
  Mail,
  Minus,
  PackagePlus,
  Repeat,
  Users,
} from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import Faq from '@/components/Faq';
import PricingPlans from '@/components/PricingPlans';
import CreditCalculator from '@/components/CreditCalculator';
import BillingProvider, { BillingPrice } from '@/components/BillingProvider';
import { BOOK_DEMO_HREF, SITE_URL } from '@/lib/site';
import { ORG_ID, SITE_ID, breadcrumbSchema, faqSchema, graph } from '@/lib/schema';
import { CREDIT_MENU_GROUPS, CREDIT_PACKS, CREDIT_RULE_GROUPS, FEATURE_TABLE, PACK_MONTHS, PLANS, PRICING_APPROVED, WORKED_EXAMPLE } from '@/lib/pricing';

/** Copy: "Harvin AI Pricing Page: Developer Handoff" (9 Nov 2026). Numbers live in lib/pricing.ts. */
export const metadata: Metadata = {
  title: { absolute: 'Harvin AI Pricing: Start Free, Plans From $99' },
  description:
    'Start free with 250 credits. Plans from $99 a month with unlimited seats. Pay for research and contacts, only when an email or phone is found.',
  alternates: { canonical: '/pricing' },
  applicationName: 'Harvin AI',
  authors: [{ name: 'Harvin AI' }],
  publisher: 'Harvin AI',
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Start free. Pay for what Harvin AI finds.',
    description: 'Plans from $99 a month with unlimited seats. Contacts charged only when found.',
    url: '/pricing',
    siteName: 'Harvin AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Start free. Pay for what Harvin AI finds.',
    description: 'Plans from $99 a month with unlimited seats. Contacts charged only when found.',
  },
};

/** FAQ text and FAQPage JSON-LD must match word for word. */
const PRICING_FAQ = [
  {
    q: 'How much does Harvin AI cost?',
    a: 'Harvin AI starts free with 250 credits. Paid plans are Starter at $99 a month for 5,000 credits, Growth at $349 for 20,000, Agency at a custom price with custom credits, and Enterprise from $12,000 a year. Every paid plan includes unlimited seats. Annual billing saves about 20%. Credits pay for research, fields, contacts and signal monitoring.',
  },
  {
    q: 'Do you charge per seat?',
    a: "No. Every paid plan includes unlimited seats for people at your company. Credits are shared across the team, and admins can set a monthly credit limit for each person. Agency plans can also add guest seats for client teams, each tied to that client's workspace.",
  },
  {
    q: 'What is a credit?',
    a: 'A credit is the unit Harvin AI uses to charge for work. Company Fit scoring is optional and costs 1 credit per 22 companies, a standard research field 1 per company, a deep-research field 3, a work email 1 and a phone number 14 when found. Finding companies and decision-makers is free, up to three per company on Free and up to ten on paid plans, as are industry, employee size, annual revenue, headquarters and country.',
  },
  {
    q: "Do I pay if Harvin AI doesn't find a contact?",
    a: 'No. Emails and phone numbers are charged only when a source in the waterfall returns a qualifying result. If nothing qualifying is found, no credits are used. If a contact turns out to be invalid, the credits are refunded automatically.',
  },
  {
    q: 'Does exporting cost credits?',
    a: "Exporting researched companies, and people whose email or phone you've revealed, is free. Exporting a person without a revealed contact uses 1 credit, charged once. Re-exports and CRM syncs of records you've already paid for are always free.",
  },
  {
    // [DECISION A] Recommended variant: phone code sent at the first contact reveal.
    q: 'Why do you ask for a work email and phone number?',
    a: 'To keep the free plan fair: one free workspace per company. You sign up with your work email, and we verify your phone once with a one-time code before your first contact reveal. We use your number only for verification and account security.',
  },
  {
    q: 'Do unused credits roll over?',
    a: 'Monthly plan credits roll over for one month, then expire. Annual plans receive all credits at the start of the year. Credit packs are a one-time purchase, and unused pack credits stay valid for 12 months from purchase. Free plan credits don’t expire.',
  },
  {
    q: 'Is there a free trial?',
    a: "Yes. The Free plan gives you 250 credits once, discovery previews of 25 companies per search with fit reasons, and 10 free contact reveals. No card is needed. You'll need a work email and a phone number to verify your account.",
  },
  {
    q: 'Which plan should I choose?',
    a: "Starter suits one person or a small team working one market. Growth suits a team that wants CRM sync and Signals. Agency suits agencies running separate profiles for each client. Enterprise suits larger teams buying credits annually. Every paid plan has unlimited seats, so choose by how many credits you'll use; the calculator recommends a plan.",
  },
  {
    q: 'Why does Harvin AI charge for research and not only contacts?',
    a: "Because research is where Harvin AI does the work other tools don't: finding companies outside your filters, checking the details that decide fit and explaining every score. Charging for it keeps contact prices in line with the market and lets you score companies before paying to reach them.",
  },
  {
    q: 'Can I cancel any time?',
    a: 'Monthly plans can be cancelled before the next billing date. See the Refund Policy for details.',
  },
  {
    q: 'Can I use Harvin AI data however I like?',
    a: "You can use it for your own sales and marketing. Reselling or redistributing data, automated scraping, and creating several free workspaces for one company aren't allowed. See the Acceptable Use policy.",
  },
];

/** Product + Offers only once prices are approved (handoff §4.8 JSON-LD). */
const productSchema = {
  '@type': 'Product',
  name: 'Harvin AI',
  brand: { '@type': 'Brand', '@id': ORG_ID, name: 'Harvin AI' },
  description: 'B2B company discovery and research. Start free; paid plans from $99 a month with unlimited seats.',
  offers: PLANS.filter((p) => p.monthly !== null).map((p) => ({
    '@type': 'Offer',
    name: p.name,
    price: String(p.monthly),
    priceCurrency: 'USD',
    ...(p.monthly
      ? {
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: String(p.monthly),
            priceCurrency: 'USD',
            unitText: 'MONTH',
          },
        }
      : {}),
  })),
};

/* ── Shared styles (same language as the homepage) ─────────────────────── */
// Same shell as Data Building: sand page, white cards, ember accents; follows the site theme.
const SECTION = 'scroll-mt-20 border-b border-slate-200 px-6 py-20 dark:border-white/[0.06] lg:py-24';
const BAND = 'bg-sand-50 dark:bg-[#0A0908]';
const WRAP = 'reveal-on-scroll mx-auto max-w-[1180px]';
const SURFACE =
  'rounded-2xl border border-slate-200 bg-pure shadow-[0_18px_44px_rgba(15,23,42,0.06)] dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-[0_18px_44px_rgba(0,0,0,0.45)]';

/** Small sentence-case label above a headline: plain stone text, no ember. */
function Eyebrow({ children, onPaper }: { children: ReactNode; onPaper?: boolean }) {
  return (
    <p
      // Same uppercase ember label as Data Building / the homepage.
      className={`text-[12px] font-semibold uppercase tracking-[0.16em] ${onPaper ? 'text-ember-600' : 'text-ember-500 dark:text-ember-400'}`}
    >
      {children}
    </p>
  );
}

const GROUP_ICONS = { free: Gift, research: FileSearch, contacts: Mail, exports: ArrowDownToLine, signals: Bell } as const;

const RULE_GROUP_ICONS = { charge: Coins, free: Gift, validity: CalendarClock, team: Users } as const;

/** Worked-example bar colours, in WORKED_EXAMPLE order. */
const WORKED_COLORS = ['bg-ember-500', 'bg-slate-400 dark:bg-slate-300', 'bg-slate-600 dark:bg-slate-400'];

const GROWTH_COL = PLANS.findIndex((p) => p.id === 'growth');

export default function PricingPage() {
  const workedTotal = WORKED_EXAMPLE.reduce((sum, r) => sum + r.credits, 0);

  return (
    // Follows the site theme like Data Building: sand in light mode, near-black in dark.
    <div className="min-h-screen bg-sand-100 text-slate-900 transition-colors duration-300 dark:bg-[#040404] dark:text-white">
      <JsonLd
        data={graph(
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Pricing', path: '/pricing' },
          ]),
          { '@type': 'WebPage', name: 'Harvin AI Pricing', url: `${SITE_URL}/pricing`, isPartOf: { '@id': SITE_ID } },
          faqSchema(PRICING_FAQ),
          ...(PRICING_APPROVED ? [productSchema] : []),
        )}
      />
      <Navbar />

      <BillingProvider>
      <main>
        {/* ═══ Hero + plans ═════════════════════════════════════════════════ */}
        {/* Not id="hero": the Navbar switches to its on-dark styling over any #hero. */}
        <section id="pricing-hero" className="relative isolate overflow-hidden border-b border-slate-200 px-6 pb-20 pt-36 dark:border-white/[0.06] lg:pb-24 lg:pt-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgb(var(--ember-500)/0.07),transparent_45%),radial-gradient(circle_at_78%_55%,rgb(var(--ember-500)/0.05),transparent_50%)] dark:bg-[radial-gradient(circle_at_18%_24%,rgb(var(--ember-500)/0.16),transparent_45%),radial-gradient(circle_at_78%_55%,rgb(var(--ember-500)/0.10),transparent_50%)]"
          />
          <div className="relative mx-auto max-w-[1240px]">
            <div className="max-w-[860px]">
              <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.16em] text-ember-500 dark:text-ember-400">Pricing</p>
              <h1 className={`${H1} mt-5 animate-fade-up text-slate-950 [animation-delay:80ms] [animation-fill-mode:both] dark:text-white`}>
                Start free. <span className="text-ember-500 dark:text-ember-400">Pay for what Harvin AI finds.</span>
              </h1>
              <p className={`${LEAD} mt-6 max-w-[640px] animate-fade-up text-slate-600 [animation-delay:160ms] [animation-fill-mode:both] dark:text-slate-300`}>
                Every plan uses credits, and every paid plan includes unlimited seats. You spend credits on the companies
                Harvin AI researches and scores, the fields you add, and the emails and phone numbers it finds. Contacts
                are charged only when found.
              </p>
            </div>
            <div className="mt-12 animate-fade-up [animation-delay:240ms] [animation-fill-mode:both]">
              <PricingPlans />
            </div>
          </div>
        </section>

        {/* ═══ Credit menu ══════════════════════════════════════════════════ */}
        <section id="credit-menu" className={`${SECTION} ${BAND}`}>
          <div className={WRAP}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[640px]">
                <Eyebrow>Credits</Eyebrow>
                <h2 className={`mt-5 ${H2}`}>What do credits pay for?</h2>
                <p className={`${LEAD} mt-4 text-slate-600 dark:text-slate-300`}>
                  Finding companies and people is free. Credits pay for research, verified contacts and signal monitoring.
                </p>
              </div>
              <a href="#calculator" className="group inline-flex shrink-0 items-center gap-1.5 text-[14.5px] font-semibold text-slate-950 underline decoration-slate-300 decoration-2 underline-offset-[6px] hover:decoration-ember-500 dark:text-white dark:decoration-white/25">
                Estimate your credits
                <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {CREDIT_MENU_GROUPS.map((g) => {
                const Icon = GROUP_ICONS[g.id];
                const free = g.id === 'free';
                return (
                  <div key={g.id} className={`${SURFACE} flex flex-col p-6 ${free ? 'lg:row-span-2' : ''}`}>
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid h-9 w-9 place-items-center rounded-lg ${
                          free ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-ember-500/10 text-ember-600 dark:text-ember-400'
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-[17px] font-[400] text-slate-950 dark:text-white">{g.title}</h3>
                        <p className="text-[13px] text-slate-500 dark:text-slate-400">{g.blurb}</p>
                      </div>
                    </div>
                    <dl className="mt-5 divide-y divide-slate-100 border-t border-slate-100 dark:divide-white/[0.06] dark:border-white/[0.06]">
                      {g.rows.map((row) => {
                        const isFree = row.credits === 'Free' || row.credits === 'Refunded';
                        return (
                          <div key={row.action} className="flex items-start justify-between gap-4 py-3.5">
                            <dt className="min-w-0">
                              <span className="block text-[14.5px] font-medium text-slate-900 dark:text-white">{row.action}</span>
                              {row.detail ? <span className="mt-0.5 block text-[12.5px] leading-snug text-slate-500 dark:text-slate-400">{row.detail}</span> : null}
                            </dt>
                            <dd
                              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-semibold tabular-nums ${
                                isFree ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100 text-slate-900 dark:bg-white/[0.06] dark:text-white'
                              }`}
                            >
                              {/^\d+$/.test(row.credits) ? `${row.credits} credit${row.credits === '1' ? '' : 's'}` : row.credits}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                );
              })}
            </div>

            <p className="mt-8 flex items-start gap-2.5 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
              <Repeat size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-ember-500" />
              Each record is paid for once. Exporting it again or syncing it to your CRM is always free.
            </p>
          </div>
        </section>

        {/* ═══ What $99 buys ════════════════════════════════════════════════ */}
        <section id="worked-example" className={SECTION}>
          <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16`}>
            <div>
              <Eyebrow>Worked example</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>What does $99 a month buy?</h2>
              <p className={`mt-5 ${LEAD}`}>On Starter, 5,000 credits cover a realistic month for one SDR:</p>
            </div>
            <div className={`${SURFACE} p-6 sm:p-8`}>
              <div className="flex items-baseline justify-between">
                <p className="text-[14px] font-medium text-slate-500 dark:text-slate-400">Starter · one month</p>
                <p className="font-display text-[32px] font-medium leading-none text-slate-950 dark:text-white">
                  {workedTotal.toLocaleString('en-US')}
                  <span className="ml-1.5 text-[14px] font-normal text-slate-500 dark:text-slate-400">credits</span>
                </p>
              </div>
              <div className="mt-5 flex h-4 gap-1 overflow-hidden rounded-full" aria-hidden="true">
                {WORKED_EXAMPLE.map((r, i) => (
                  <span key={r.work} className={`${WORKED_COLORS[i]} h-full first:rounded-l-full last:rounded-r-full`} style={{ width: `${(r.credits / workedTotal) * 100}%` }} />
                ))}
              </div>
              <table className="mt-6 w-full text-[15px]">
                <caption className="sr-only">Credits used by one SDR on Starter in a month</caption>
                <thead className="sr-only">
                  <tr>
                    <th scope="col">Work</th>
                    <th scope="col">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {WORKED_EXAMPLE.map((r, i) => (
                    <tr key={r.work} className="border-b border-slate-200 dark:border-rule">
                      <td className="py-3 text-slate-700 dark:text-slate-300">
                        <span className="flex items-center gap-3">
                          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${WORKED_COLORS[i]}`} />
                          {r.work}
                        </span>
                      </td>
                      <td className="py-3 text-right font-semibold tabular-nums text-slate-950 dark:text-white">
                        {r.credits.toLocaleString('en-US')}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="pt-4 font-semibold text-slate-950 dark:text-white">Total</td>
                    <td className="pt-4 text-right font-semibold tabular-nums text-slate-950 dark:text-white">{workedTotal.toLocaleString('en-US')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ═══ Calculator ═══════════════════════════════════════════════════ */}
        <section id="calculator" className={`${SECTION} ${BAND}`}>
          <div className={WRAP}>
            <div className="max-w-[720px]">
              <Eyebrow>Calculator</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>Estimate your credits</h2>
            </div>
            <div className="mt-12">
              <CreditCalculator />
            </div>
          </div>
        </section>

        {/* ═══ Credit packs + how credits work ════════════════════════════ */}
        {/* Figures and rules mirror the product (lib/pricing.ts → CREDIT_PACKS, CREDIT_RULE_GROUPS). */}
        <section className={SECTION}>
          <div className={WRAP}>
            <div className="max-w-[720px]">
              <Eyebrow>Credits</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>Top up when you need to. Pay only for what Harvin AI finds.</h2>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              {/* Packs */}
              <div id="top-ups" className={`${SURFACE} flex flex-col p-7 sm:p-8`}>
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-ember-500/10 text-ember-600 dark:text-ember-400">
                    <PackagePlus size={18} aria-hidden="true" />
                  </span>
                  <h3 className="text-[18px] font-[400] text-slate-950 dark:text-white">Credit packs</h3>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Add credits on any paid plan. Each pack is a one-time purchase, not a subscription, and its credits stay valid for {PACK_MONTHS} months.
                </p>

                <ul className="mt-6 space-y-2.5">
                  {CREDIT_PACKS.map((p, i) => {
                    const base = (CREDIT_PACKS[0].price / CREDIT_PACKS[0].credits) * 1000;
                    const per = (p.price / p.credits) * 1000;
                    const save = Math.round((1 - per / base) * 100);
                    const best = i === CREDIT_PACKS.length - 1;
                    return (
                      <li
                        key={p.credits}
                        className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border px-4 py-3.5 transition-colors ${
                          best ? 'border-ember-500 bg-ember-500/[0.04]' : 'border-slate-200 hover:border-slate-300 dark:border-white/[0.08] dark:hover:border-white/20'
                        }`}
                      >
                        {best ? (
                          <span className="absolute -top-2.5 right-4 rounded-full bg-slate-950 dark:bg-white px-2 py-0.5 text-[11px] font-semibold text-pure dark:text-slate-950">Best value</span>
                        ) : null}
                        <div className="min-w-0">
                          <p className="text-[16px] font-semibold tabular-nums text-slate-950 dark:text-white">{p.credits.toLocaleString('en-US')} credits</p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                            <span className="tabular-nums">${per.toFixed(2)} per 1,000</span>
                            {save > 0 ? (
                              <span className="rounded-full bg-emerald-500/10 px-1.5 py-[1px] text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Save {save}%</span>
                            ) : null}
                          </p>
                        </div>
                        <p className="font-display text-[26px] font-medium leading-none tabular-nums text-slate-950 dark:text-white">${p.price}</p>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-5 text-[13px] text-slate-500 dark:text-slate-400">Savings are compared with the {CREDIT_PACKS[0].credits.toLocaleString('en-US')}-credit pack. Packs aren’t available on the Free plan.</p>
              </div>

              {/* Rules */}
              <div id="rules" className={`${SURFACE} p-7 sm:p-8`}>
                <h3 className="text-[18px] font-[400] text-slate-950 dark:text-white">How credits work</h3>
                <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                  {CREDIT_RULE_GROUPS.map((g) => {
                    const Icon = RULE_GROUP_ICONS[g.id];
                    return (
                      <div key={g.id}>
                        <p className="flex items-center gap-2.5 text-[14.5px] font-semibold text-slate-950 dark:text-white">
                          <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                            <Icon size={14} aria-hidden="true" />
                          </span>
                          {g.title}
                        </p>
                        <ul className="mt-3 space-y-2.5">
                          {g.rules.map((rule) => (
                            <li key={rule} className="flex gap-2.5 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
                              <Check size={14} strokeWidth={2.6} aria-hidden="true" className="mt-[5px] shrink-0 text-ember-500" />
                              <span>{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 dark:border-white/[0.08]">
                  <Link
                    href="/refund"
                    className="group inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-950 underline decoration-slate-300 decoration-2 underline-offset-[6px] transition-colors hover:decoration-ember-500 dark:text-white dark:decoration-white/25"
                  >
                    Refund Policy
                    <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <a href="#credit-menu" className="text-[14px] text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-white">
                    See what each action costs
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ Feature table ════════════════════════════════════════════════ */}
        <section id="feature-table" className={`${SECTION} ${BAND}`}>
          <div className={WRAP}>
            <div className="max-w-[720px]">
              <Eyebrow>Compare</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>Compare plans</h2>
            </div>
            <div className={`${SURFACE} mt-12 overflow-x-auto`}>
              <table className="w-full min-w-[820px] border-collapse text-[14.5px]">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 bg-sand-50 px-6 py-5 text-left text-[14px] font-medium text-slate-500 dark:bg-surface dark:text-slate-400">
                      Feature
                    </th>
                    {PLANS.map((p, i) => (
                      <th
                        key={p.id}
                        scope="col"
                        className={`px-4 py-5 text-center ${i === GROWTH_COL ? 'bg-slate-100 dark:bg-white/[0.04]' : ''}`}
                      >
                        <span className="block font-display text-[17px] font-medium text-slate-950 dark:text-white">{p.name}</span>
                        <span className="mt-0.5 block text-[12.5px] font-normal text-slate-500 dark:text-slate-400">
                          <BillingPrice planId={p.id} />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {FEATURE_TABLE.map((row) => (
                    <tr key={row.feature} className="group border-t border-slate-200 dark:border-rule">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-sand-50 px-6 py-3.5 text-left font-medium text-slate-800 transition-colors group-hover:bg-white dark:bg-surface dark:text-slate-200 dark:group-hover:bg-rule"
                      >
                        {row.feature}
                      </th>
                      {row.cells.map((cell, i) => (
                        <td
                          key={PLANS[i].id}
                          className={`px-4 py-3.5 text-center transition-colors group-hover:bg-white/70 dark:group-hover:bg-white/[0.02] ${i === GROWTH_COL ? 'bg-slate-100 dark:bg-white/[0.04]' : ''}`}
                        >
                          {cell === 'Yes' ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center text-ember-600 dark:text-ember-400">
                              <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                              <span className="sr-only">Included</span>
                            </span>
                          ) : cell === '–' ? (
                            <span className="inline-flex">
                              <Minus size={16} className="mx-auto text-grey" aria-hidden="true" />
                              <span className="sr-only">Not included</span>
                            </span>
                          ) : (
                            <span className="text-[13.5px] font-semibold text-slate-800 dark:text-slate-200">{cell}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <Faq items={PRICING_FAQ} />

        {/* ═══ Enterprise CTA ═══════════════════════════════════════════════ */}
        {/* The page's one warm-paper band. */}
        <section id="enterprise-cta" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="reveal-on-scroll relative mx-auto grid max-w-[1300px] gap-10 overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-12 shadow-[0_4px_32px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#0F0E0C] dark:shadow-[0_4px_40px_rgba(0,0,0,0.35)] sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:px-14">
            <div>
              <Eyebrow onPaper>Enterprise</Eyebrow>
              <h2 className={`${H2} mt-3 text-slate-900 dark:text-white`}>
                Buying for a <span className="text-ember-500 dark:text-ember-400">larger team?</span>
              </h2>
              <p className={`${LEAD} mt-4 max-w-[580px] text-slate-600 dark:text-slate-400`}>
                Enterprise gives you annual credits, unlimited seats, SSO, guided onboarding and your first list built
                with our team. Bring one market and we&rsquo;ll show you what Harvin AI finds.
              </p>
              <Link
                href={BOOK_DEMO_HREF}
                className="group mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 dark:bg-white px-6 py-3.5 text-[14.5px] font-semibold text-pure dark:text-slate-950 shadow-[0_4px_14px_rgba(13,13,12,0.4)] transition-all duration-200 hover:bg-slate-800 dark:hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2"
              >
                Talk to sales
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-white/10 dark:border-white/10" aria-hidden="true">
              {['Annual credits', 'Unlimited seats', 'SSO', 'Guided onboarding', 'First list built with you'].map((f) => (
                <li key={f} className="flex items-center gap-3 py-3.5 text-[16px] text-slate-900 dark:text-white">
                  <Check size={16} strokeWidth={2.5} className="shrink-0 text-ember-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      </BillingProvider>

      <Footer />
    </div>
  );
}
