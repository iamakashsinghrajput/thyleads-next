import type { Metadata } from 'next';
import Navbar from '@/components/legacy-home/Navbar';
import Footer from '@/components/Footer';
import '@/components/legacy-home/legacy-home.css';
import { legacyFontVars } from '@/components/legacy-home/fonts';
import AccountIntelligence from '@/components/legacy-home/account-intelligence/AccountIntelligence';

export const metadata: Metadata = {
  title: 'Account Intelligence — Know Which Accounts to Work, and Why Now | Harvin',
  description:
    'Harvin combines Company Fit with 20+ signal types, then puts company research, decision-makers and verified email and phone for every account in one view.',
  alternates: { canonical: '/account-intelligence' },
  openGraph: {
    title: 'Account Intelligence — Know Which Accounts to Work, and Why Now | Harvin',
    description:
      'Company Fit tells you who. Signals tell you when. Account 360 shows why it fits, what changed and who to reach.',
    url: '/account-intelligence',
    images: ['/opengraph-image'],
  },
};

export default function AccountIntelligencePage() {
  return (
    // Built exactly like /data-building: the homepage design system scoped to
    // .legacy-home, sand in light mode and near-black in dark.
    <>
      <div className={`legacy-home ${legacyFontVars}`}>
        <div className="min-h-screen bg-sand-100 transition-colors duration-300 dark:bg-slate-950">
          <Navbar />
          <main>
            <AccountIntelligence />
          </main>
        </div>
      </div>
      {/* Footer sits outside .legacy-home, as on /data-building. */}
      <div className="relative z-10">
        <Footer />
      </div>
    </>
  );
}
