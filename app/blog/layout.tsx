import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog — Finding the B2B Companies Your Database Misses',
  description:
    'Plain guides to finding B2B companies by what they do, checking why each one fits, and finding the person who decides.',
  alternates: { canonical: '/blog' },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
