/**
 * Pricing from "Harvin AI Pricing Page: Developer Handoff" (9 Nov 2026), with
 * credit rates, packs and credit rules checked against the product's own
 * source of truth (employee-tracking: src/lib/enterprise/pricing.ts,
 * CREDIT_RATES / CREDIT_PACKS / CREDIT_RULES_TEXT). Keep the two in step.
 * The homepage teaser, pricing page and calculator all read from this file so
 * an approved change lands in one place.
 *
 * The handoff is the final, approved copy, so the Product/Offer JSON-LD is on.
 * Open launch decisions (A: when the phone code is sent, B: who can buy packs,
 * C: export-charge wording) use the handoff's recommended options.
 */
export const PRICING_APPROVED = true;

export const FREE_CREDITS = 250;
export const PREVIEW_COMPANIES = 25;
export const FREE_REVEALS = 10;
/** Decision-makers found per company: free on every plan, capped by plan. */
export const FREE_LEADS_PER_COMPANY = 3;
export const MAX_LEADS_PER_COMPANY = 10;
/** Pack credits stay valid this many months after purchase. */
export const PACK_MONTHS = 12;

/** Credit pack — paid plans only [DECISION B]. */
export const CREDIT_PACK = { credits: 2500, price: 59 } as const;

export const CREDIT_PACKS = [
  CREDIT_PACK,
  { credits: 5000, price: 109 },
  { credits: 10000, price: 199 },
  { credits: 25000, price: 449 },
] as const;

export const COMPANIES_PER_SCORING_CREDIT = 22;
export const scoringCredits = (companies: number) => (companies > 0 ? Math.ceil(companies / COMPANIES_PER_SCORING_CREDIT) : 0);

/** Look-alike companies: 5 credits per 1,000 found, rounded up per list. Previews are free. */
export const LOOKALIKE_CREDITS_PER_1000 = 5;
export const lookalikeCredits = (companies: number) => (companies > 0 ? Math.ceil(companies / 1000) * LOOKALIKE_CREDITS_PER_1000 : 0);

export type PlanId = 'free' | 'starter' | 'growth' | 'agency' | 'enterprise';

export type Plan = {
  id: PlanId;
  name: string;
  /** USD per month, monthly billing. null = custom. */
  monthly: number | null;
  /** USD per month, billed annually. null = custom. */
  annual: number | null;
  priceNote?: string;
  /** Monthly credit allowance, used by the plan cards and the calculator. */
  monthlyCredits?: number;
  /** Seat chip text. Paid plans are never differentiated by seats. */
  seats: string;
  bestFor: string;
  oneLiner: string;
  inclusions: string[];
  cta: string;
  badge?: string;
};

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    monthly: 0,
    annual: 0,
    seats: '1 seat',
    bestFor: 'Seeing what Harvin AI finds',
    oneLiner: 'See 25 companies your database misses, with the reasons each one fits.',
    inclusions: ['Company Profile', 'Discovery previews (25 companies per search)', '10 free contact reveals', 'No CSV export'],
    cta: 'Start free',
  },
  {
    id: 'starter',
    name: 'Starter',
    monthly: 99,
    annual: 79,
    monthlyCredits: 5000,
    seats: 'Unlimited seats',
    bestFor: 'One SDR or founder, or a small team working one market',
    oneLiner: 'Everything one person needs to build and work a list each month.',
    inclusions: ['Everything in Free', 'Unlimited seats', 'Full research and Company Fit', 'People Search & Contacts', 'Data Enrichment (upload lists)', 'CSV export'],
    cta: 'Start with Starter',
  },
  {
    id: 'growth',
    name: 'Growth',
    monthly: 349,
    annual: 279,
    monthlyCredits: 20000,
    seats: 'Unlimited seats',
    bestFor: 'A sales team with a CRM and sequencer',
    oneLiner: 'Shared lists, CRM and sequencer sync, and room to research more.',
    inclusions: ['Everything in Starter', '3 Company Profiles', 'CRM and sequencer sync', 'Enrich Column', 'Signals'],
    cta: 'Start with Growth',
    badge: 'Most popular',
  },
  {
    id: 'agency',
    name: 'Custom',
    monthly: null,
    annual: null,
    priceNote: 'Annual agreement, priced for your team',
    seats: 'Unlimited seats',
    bestFor: 'Agencies running many clients',
    oneLiner: 'Custom credits and a separate Company Profile and workspace for every client.',
    inclusions: ['Everything in Growth', 'Custom credits', 'Unlimited client profiles', 'Client workspaces', 'Guest seats for client teams'],
    cta: 'Talk to sales',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthly: null,
    annual: null,
    priceNote: 'From $12,000/year',
    seats: 'Unlimited seats',
    bestFor: 'Larger teams and annual commitments',
    oneLiner: 'Annual credits, SSO, onboarding and your first list built with you.',
    inclusions: [
      'Everything in Agency',
      'Custom credits',
      'SSO',
      'Guided onboarding',
      'First list built with you',
      'Deal-outcome sync to improve Company Fit',
    ],
    cta: 'Talk to sales',
  },
];

/**
 * Credit menu, grouped for display. Rates match the product's CREDIT_RATES;
 * `detail` holds the qualifier so the action itself stays short.
 */
export const CREDIT_MENU_GROUPS: {
  id: 'free' | 'research' | 'contacts' | 'exports' | 'signals';
  title: string;
  blurb: string;
  rows: { action: string; detail?: string; credits: string }[];
}[] = [
  {
    id: 'free',
    title: 'Always free',
    blurb: 'Finding companies and people costs nothing.',
    rows: [
      { action: 'Finding companies', detail: 'Free plan: previews of up to 25 companies per search', credits: 'Free' },
      { action: 'Decision-makers matched to your Target Profile', detail: `Up to ${FREE_LEADS_PER_COMPANY} per company on Free, ${MAX_LEADS_PER_COMPANY} on paid plans`, credits: 'Free' },
      { action: 'Firmographics', detail: 'Industry, employee size, annual revenue, headquarters, country', credits: 'Free' },
      { action: 'Email or phone with no qualifying result', credits: 'Free' },
      { action: 'Invalid contact', detail: 'Credits are returned automatically', credits: 'Refunded' },
    ],
  },
  {
    id: 'research',
    title: 'Company research',
    blurb: 'Pay for the research that decides fit.',
    rows: [
      { action: 'Company Fit scoring', detail: 'Optional', credits: '1 per 22 companies' },
      { action: 'Look-alike companies', detail: 'Companies like one you pick; preview is free', credits: '5 per 1,000 companies' },
      { action: 'Standard research field', detail: 'Category, business model, funding, tech stack', credits: '1 per company' },
      { action: 'Deep-research field', detail: 'Store count, monthly active users, location count', credits: '3 per company' },
    ],
  },
  {
    id: 'contacts',
    title: 'Contacts',
    blurb: 'Charged only when a contact is found.',
    rows: [
      { action: 'Work email found', credits: '1' },
      { action: 'Phone number found', credits: '14' },
    ],
  },
  {
    id: 'exports',
    title: 'Exports',
    blurb: 'Each record is paid for once.',
    rows: [
      { action: 'Researched companies', detail: 'And people with a revealed email or phone', credits: 'Free' },
      { action: 'Person without a revealed email or phone', detail: 'Charged once per person', credits: '1' },
    ],
  },
  {
    id: 'signals',
    title: 'Signals',
    blurb: 'Growth plan and above.',
    rows: [{ action: 'Signal monitoring', detail: 'Per account, per month', credits: '5' }],
  },
];

export const CREDIT_COSTS = {
  standardField: 1,
  deepField: 3,
  /** Charged per successful work email found. */
  email: 1,
  /** Charged per successful phone number found. */
  phone: 14,
  signalAccount: 5,
  exportPerson: 1,
  /** Charged per block of 1,000 look-alike companies found, rounded up per list. */
  lookalikePer1000: LOOKALIKE_CREDITS_PER_1000,
} as const;

/** Credits derive from CREDIT_COSTS so the example can't drift from the menu. */
export const WORKED_EXAMPLE: { work: string; credits: number }[] = [
  { work: '2,000 look-alike companies found', credits: lookalikeCredits(2000) },
  { work: '1,000 companies scored for Company Fit', credits: scoringCredits(1000) },
  { work: '1,600 work emails found', credits: 1600 * CREDIT_COSTS.email },
  { work: '100 phone numbers found', credits: 100 * CREDIT_COSTS.phone },
];

/** "How credits work", grouped. Mirrors the product's CREDIT_RULES_TEXT. */
export const CREDIT_RULE_GROUPS: { id: 'charge' | 'free' | 'validity' | 'team'; title: string; rules: string[] }[] = [
  {
    id: 'charge',
    title: 'You pay for results',
    rules: [
      'Emails and phone numbers are charged only when found. Invalid contacts are refunded as credits automatically.',
      'Each record is charged once. Exporting it again or syncing it to your CRM is free.',
      'A person exported without a revealed email or phone uses 1 credit, charged once.',
      'A look-alike list uses 5 credits for every 1,000 companies it finds, rounded up. Previewing look-alikes is free.',
    ],
  },
  {
    id: 'free',
    title: 'Included at no cost',
    rules: [
      `Finding companies and decision-makers: up to ${FREE_LEADS_PER_COMPANY} per company on Free and up to ${MAX_LEADS_PER_COMPANY} on paid plans.`,
      'Industry, employee size, annual revenue, headquarters and country on every company.',
      'Exporting researched companies, and people with a revealed email or phone.',
    ],
  },
  {
    id: 'validity',
    title: 'How long credits last',
    rules: [
      'Monthly plan credits roll over for one month and are used first, then expire.',
      'Annual plans receive the full year’s credits up front.',
      `Credit pack credits stay valid for ${PACK_MONTHS} months after purchase.`,
      'Free plan credits don’t expire.',
    ],
  },
  {
    id: 'team',
    title: 'Built for teams',
    rules: [
      'Every paid plan includes unlimited seats for people at your company.',
      'Credits are shared across the team, and admins can set a monthly limit for each person.',
      'Change or cancel your plan any time. Changes apply from your next billing date.',
    ],
  },
];

/** '–' renders as "Not included", 'Yes' as "Included"; anything else is shown as text. */
type Cell = string;
export const FEATURE_TABLE: { feature: string; cells: [Cell, Cell, Cell, Cell, Cell] }[] = [
  { feature: 'Credits', cells: ['250 once', '5,000 / month', '20,000 / month', 'Custom', 'Custom, annual'] },
  { feature: 'Seats', cells: ['1', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'] },
  { feature: 'Company Profiles', cells: ['1', '1', '3', 'Unlimited', 'Custom'] },
  { feature: 'Discovery previews', cells: ['Yes', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Research and Company Fit', cells: ['Preview only', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Research fields', cells: ['–', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Enrich Column', cells: ['–', '–', 'Yes', 'Yes', 'Yes'] },
  { feature: 'People Search (multi-source waterfall)', cells: ['Yes', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Email and phone waterfall', cells: ['10 free reveals', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Name and title normalization', cells: ['Yes', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Data Enrichment (upload lists)', cells: ['–', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'CSV export (pay once per record)', cells: ['–', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'CRM and sequencer sync', cells: ['–', '–', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Signals', cells: ['–', '–', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Client workspaces and guest seats', cells: ['–', '–', '–', 'Yes', 'Yes'] },
  { feature: 'Per-person credit limits', cells: ['–', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'Credit packs', cells: ['–', 'Yes', 'Yes', 'Yes', 'Yes'] },
  { feature: 'SSO', cells: ['–', '–', '–', '–', 'Yes'] },
  { feature: 'Guided onboarding', cells: ['–', '–', '–', '–', 'Yes'] },
];

export type Recommendation =
  | { kind: 'none' }
  | { kind: 'enterprise'; plan: Plan }
  | {
      kind: 'plan';
      plan: Plan;
      packs: number;
      /** Pack sizes added on top of the plan (may be empty). */
      packSizes: number[];
      /** Plan credits plus pack credits. */
      credits: number;
      /** USD this month. */
      price: number;
      /** Next plan up, shown when packs are part of the option. */
      next?: Plan;
    };

/**
 * Calculator recommendation (handoff "Recommendation logic"):
 * candidates are each paid plan alone or plus 1–2 credit packs of any size; any signal
 * accounts remove Starter; the cheapest option that covers the total wins;
 * nothing covers it → Enterprise; total 0 → no recommendation.
 */
export function recommendPlan(totalCredits: number, usesSignals: boolean): Recommendation {
  if (totalCredits <= 0) return { kind: 'none' };
  const paid = PLANS.filter((p) => p.monthlyCredits !== undefined && p.monthly !== null);
  const eligible = usesSignals ? paid.filter((p) => p.id !== 'starter') : paid;

  // Plan alone, or plus up to two packs of any size (the product sells four).
  const combos: (typeof CREDIT_PACKS)[number][][] = [[]];
  CREDIT_PACKS.forEach((a, i) => {
    combos.push([a]);
    CREDIT_PACKS.slice(i).forEach((b) => combos.push([a, b]));
  });
  const options = eligible.flatMap((plan) =>
    combos.map((c) => ({
      plan,
      packs: c.length,
      packSizes: c.map((p) => p.credits),
      credits: (plan.monthlyCredits ?? 0) + c.reduce((s, p) => s + p.credits, 0),
      price: (plan.monthly ?? 0) + c.reduce((s, p) => s + p.price, 0),
    })),
  );
  const best = options
    .filter((o) => o.credits >= totalCredits)
    .sort((a, b) => a.price - b.price || a.packs - b.packs)[0];

  if (!best) return { kind: 'enterprise', plan: PLANS.find((p) => p.id === 'enterprise')! };
  const next = best.packs > 0 ? PLANS[PLANS.indexOf(best.plan) + 1] : undefined;
  return { kind: 'plan', ...best, next };
}
