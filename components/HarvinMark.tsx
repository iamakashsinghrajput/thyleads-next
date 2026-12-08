/*
 * The Harvin "H" mark, filled with the current accent colour (ember-500) so it
 * follows the brand palette instead of being baked into a PNG. The PNG is used
 * only as an alpha mask. Size it with className (height; width follows the
 * 119:120 aspect ratio).
 */
const MASK = {
  WebkitMaskImage: 'url(/harvin-mark.png)',
  maskImage: 'url(/harvin-mark.png)',
  WebkitMaskSize: 'contain',
  maskSize: 'contain',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskPosition: 'center',
  maskPosition: 'center',
} as const;

export default function HarvinMark({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden="true" className={`inline-block aspect-[119/120] bg-ember-500 ${className}`} style={{ ...MASK, ...style }} />;
}
