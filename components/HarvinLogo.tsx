import HarvinMark from '@/components/HarvinMark';

/*
 * "Harvin AI" lockup: the wordmark PNG (mark erased) with the accent-coloured
 * mark laid over the space it left. `tone` picks dark ink (light backgrounds)
 * or light ink (dark backgrounds). Size it with a height class in className.
 */
export default function HarvinLogo({
  tone = 'dark',
  alt = 'Harvin AI',
  loading = 'lazy',
  className = '',
}: {
  tone?: 'dark' | 'light';
  alt?: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}) {
  return (
    <span className={`relative inline-block ${className}`}>
      <img
        src={tone === 'light' ? '/harvin-wordmark-light.png' : '/harvin-wordmark.png'}
        alt={alt}
        loading={loading}
        className="block h-full w-auto"
      />
      <HarvinMark className="absolute inset-y-0 left-0 h-full" />
    </span>
  );
}
