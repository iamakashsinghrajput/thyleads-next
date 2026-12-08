import { H1, LEAD } from '@/components/type';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, Clock, Mail, MapPin } from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { ORG_ID, breadcrumbSchema, graph } from '@/lib/schema';
import { LEGAL_NAME, SITE_URL } from '@/lib/site';
import ContactForm from './ContactForm';

/**
 * The page three blog CTAs and one prose link pointed at for months while it
 * did not exist. Those now point at /platform, but a company with a registered
 * address and a published support address should have somewhere to send people
 * who want to talk — and the trust signals below (legal entity, company
 * number, registered office) are the ones a crawler reads to decide the site
 * belongs to a real business.
 *
 * The form posts to the same handler as the early-access modal; see
 * ./ContactForm.tsx for why this one surfaces failures and the modal does not.
 */

const CONTACT_EMAIL = 'admin@harvin.ai';

export const metadata: Metadata = {
  title: 'Contact Harvin',
  description:
    'Talk to the Harvin team about finding the B2B customers your database misses — company discovery, research, decision-makers and verified email and phone. We reply within one working day.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Harvin',
    description:
      'Questions about Harvin, a demo, or your account — reach the team directly.',
    url: '/contact',
    /* Next replaces a parent's `openGraph` wholesale rather than merging
       `images` into it, so every segment that declares its own block has to
       name the card (app/opengraph-image.tsx) again or ship with none. */
    images: ['/opengraph-image'],
  },
};

const DETAILS = [
  {
    Icon: Mail,
    label: 'Email',
    lines: [CONTACT_EMAIL],
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    Icon: Clock,
    label: 'Response time',
    lines: ['Within one working day', 'Monday to Friday'],
  },
  {
    Icon: Building2,
    label: 'Registered company',
    lines: [LEGAL_NAME, 'Company number 17080422', 'Registered in England and Wales'],
  },
  {
    Icon: MapPin,
    label: 'Registered office',
    lines: ['124 City Road', 'London EC1V 2NX', 'United Kingdom'],
  },
];

export default function ContactPage() {
  return (
    // This page is always dark (like /pricing, /data-building, /account-intelligence): the `dark`
    // class here switches every dark: variant below (Navbar, sections, form, footer) regardless of the site theme toggle.
    <div className="min-h-screen bg-sand-100 text-slate-900 transition-colors duration-300 dark:bg-[#040404] dark:text-white">
      <JsonLd
        data={graph(
          {
            '@type': 'ContactPage',
            '@id': `${SITE_URL}/contact#page`,
            url: `${SITE_URL}/contact`,
            name: 'Contact Harvin',
            description:
              'Contact the Harvin team about Harvin AI, a demo, or an existing account.',
            mainEntity: { '@id': ORG_ID },
          },
          /* Same @id as the node the homepage declares, carrying one extra
             property — a graph merge, not a competing Organization. The
             contact point only claims what this page actually offers: email,
             in English, for sales and support. No phone number is listed
             because there is no published one to answer. */
          {
            '@type': 'Organization',
            '@id': ORG_ID,
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'sales',
              email: CONTACT_EMAIL,
              availableLanguage: 'English',
              areaServed: 'Worldwide',
            },
          },
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ])
        )}
      />
      <Navbar />

      {/* ═══ HEADER ═══════════════════════════════════════════════════════ */}
      {/* Same hero language as Data Building: ember wash, uppercase eyebrow, staggered entrance. */}
      <section className="relative isolate overflow-hidden border-b border-slate-200 px-4 pb-16 pt-36 dark:border-white/[0.06] sm:px-6 lg:px-8 lg:pb-20 lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgb(var(--ember-500)/0.07),transparent_45%),radial-gradient(circle_at_78%_55%,rgb(var(--ember-500)/0.05),transparent_50%)] dark:bg-[radial-gradient(circle_at_18%_24%,rgb(var(--ember-500)/0.16),transparent_45%),radial-gradient(circle_at_78%_55%,rgb(var(--ember-500)/0.10),transparent_50%)]"
        />
        <div className="relative mx-auto max-w-[1180px]">
          <div className="max-w-[720px]">
            <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.16em] text-ember-500 dark:text-ember-400">Contact</p>
            <h1 className={`${H1} mt-4 animate-fade-up text-slate-900 [animation-delay:120ms] [animation-fill-mode:both] dark:text-white`}>
              Talk to <span className="text-ember-500 dark:text-ember-400">us.</span>
            </h1>
            <p className={`${LEAD} mt-5 animate-fade-up text-slate-600 [animation-delay:240ms] [animation-fill-mode:both] dark:text-white/70`}>
              A demo, a question about how the platform handles your team’s setup, or something
              about an account you already have — it reaches the same small team either way. Tell us
              what you are working with and we will reply within one working day.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ FORM + DETAILS ═══════════════════════════════════════════════ */}
      <section className="border-b border-slate-200 px-4 py-14 dark:border-white/[0.06] sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-[1180px] animate-fade-up gap-12 [animation-delay:360ms] [animation-fill-mode:both] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <div className="self-start rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_44px_rgba(15,23,42,0.06)] dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-[0_18px_44px_rgba(0,0,0,0.45)] sm:p-9">
            <h2 className="font-display font-[300] text-[28px] leading-[1.1] text-slate-950 dark:text-white">
              Send us a message
            </h2>
            <p className="mb-8 mt-2 text-[16px] leading-[1.5] text-slate-600 dark:text-slate-300">
              The more you tell us about the team and the stack, the more useful the first reply is.
            </p>
            <ContactForm />
          </div>

          <div className="lg:pt-9">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-500 dark:text-ember-400">Other ways in</p>
            <h2 className="mt-3 font-display text-[28px] font-[300] leading-[1.1] text-slate-950 dark:text-white">
              Or reach us directly
            </h2>

            <dl className="mt-7 space-y-3">
              {DETAILS.map(({ Icon, label, lines, href }) => (
                <div
                  key={label}
                  className="flex gap-4 rounded-card border border-slate-200 bg-sand-50 p-4 transition-colors duration-200 hover:border-slate-300 hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:bg-white/[0.04]"
                >
                  <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-ember-500/10 text-ember-500 dark:text-ember-400">
                    <Icon size={16} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[14px] font-medium text-slate-500 dark:text-slate-400">
                      {label}
                    </dt>
                    <dd className="mt-1.5 space-y-0.5">
                      {lines.map((line, i) =>
                        href && i === 0 ? (
                          <a
                            key={line}
                            href={href}
                            className="block text-[16px] font-medium text-slate-950 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-950 dark:text-white dark:decoration-rule dark:hover:decoration-white"
                          >
                            {line}
                          </a>
                        ) : (
                          <p
                            key={line}
                            className="text-[15px] leading-[1.5] text-slate-600 dark:text-slate-300"
                          >
                            {line}
                          </p>
                        )
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            {/* <p className="mt-8 text-[14.5px] leading-[1.7] text-slate-600 dark:text-slate-400">
              Still deciding whether the category fits your team? Start with{' '}
              <Link
                href="/sdr-management-platform"
                className="font-semibold text-ember-600 underline underline-offset-4 transition-colors hover:text-ember-500 dark:text-ember-300 dark:hover:text-ember-200"
              >
                what an SDR management platform is
              </Link>
              /platform is hidden — see app/_platform.
              , or walk the modules on the{' '}
              <Link
                href="/platform"
                className="font-semibold text-ember-600 underline underline-offset-4 transition-colors hover:text-ember-500 dark:text-ember-300 dark:hover:text-ember-200"
              >
                platform page
              </Link>
             
              .
            </p> */}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
