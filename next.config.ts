import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: [
    'mongodb', 'axios', 'bcryptjs',
    '@sparticuz/chromium', 'puppeteer-core', 'puppeteer', 'puppeteer-extra', 'puppeteer-extra-plugin-stealth',
  ],

  /**
   * /platform and /product described the same thing, so the pair was collapsed
   * onto /platform. The old route is kept as a permanent redirect rather than
   * deleted outright, because it is linked from elsewhere on the web.
   */
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/dashboard', destination: 'https://origin.portal-thyleads.com/dashboard' },
        { source: '/dashboard/:path*', destination: 'https://origin.portal-thyleads.com/dashboard/:path*' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    return [
      // /platform is hidden (app/_platform). Temporary, so it can come back.
      { source: '/platform', destination: '/', permanent: false },
      { source: '/product', destination: '/', permanent: false },
      // /outreach-and-engagement is hidden (app/_outreach-and-engagement). Temporary, so it can come back.
      { source: '/outreach-and-engagement', destination: '/', permanent: false },
      // /product-tour is hidden (app/_product-tour): it describes the old SDR product. Temporary, so it can come back.
      { source: '/product-tour', destination: '/data-building', permanent: false },
      // the vertical pages shipped briefly under /services
      { source: '/services/:vertical', destination: '/solutions/:vertical', permanent: true },
      // Blog posts retired on 29 Nov 2026 (carried over from thyleads-project, not about Harvin AI).
      // Each goes to the closest new post, otherwise the blog index.
      { source: '/blog/7-best-intent-data-providers-that-sales-teams-trust-in-2026', destination: '/blog', permanent: true },
      { source: '/blog/5-best-email-outreach-service-providers-2026-edition', destination: '/blog', permanent: true },
      { source: '/blog/top-5-lead-generation-companies-for-2026', destination: '/blog/build-a-b2b-list-from-the-business-not-the-label', permanent: true },
      { source: '/blog/5-best-data-enrichment-service-providers-2026-edition', destination: '/blog/find-the-buyer-when-a-job-title-search-fails', permanent: true },
      { source: '/blog/5-best-appointment-scheduling-service-agencies-2026', destination: '/blog', permanent: true },
      { source: '/blog/every-job-posting-hiring-signals-gtm-pro', destination: '/blog/qualify-companies-by-store-count-or-app-users', permanent: true },
      { source: '/blog/waterfall-enrichment-2026-playbook', destination: '/blog/find-the-buyer-when-a-job-title-search-fails', permanent: true },
      { source: '/blog/reddit-for-b2b-lead-generation-untapped-goldmine', destination: '/blog', permanent: true },
      { source: '/blog/10-data-driven-outbound-campaigns-gtm-strategy', destination: '/blog/list-looked-right-campaign-still-flopped', permanent: true },
      { source: '/blog/winning-in-us-retailtech-2024', destination: '/blog', permanent: true },
      { source: '/blog/10-hard-earned-outreach-lessons-2024', destination: '/blog/list-looked-right-campaign-still-flopped', permanent: true },
      { source: '/blog/ultimate-guide-automated-hyper-targeted-outreach-clay-rss', destination: '/blog', permanent: true },
      { source: '/blog/india-gtm-playbook-how-saas-companies-like-clevertap-and-vwo-built-pipeline-from-zero', destination: '/blog/headcount-filters-miss-india-buyers', permanent: true },
      { source: '/blog/outsourced-sdr-vs-in-house-sales-team-in-india-cost-and-performance-comparison', destination: '/blog', permanent: true },
      { source: '/blog/how-fintech-saas-companies-are-winning-enterprise-deals-in-india', destination: '/blog/headcount-filters-miss-india-buyers', permanent: true },
      { source: '/blog/the-martech-opportunity-in-india-why-2026-is-the-year-to-move', destination: '/blog/headcount-filters-miss-india-buyers', permanent: true },
    ];
  },
};

export default nextConfig;
