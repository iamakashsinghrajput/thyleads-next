/*
 * The site's one type scale for headings and the sub-heading line under them.
 * Every page imports these instead of writing its own sizes, so headings look
 * the same everywhere. All set in Hanken Grotesk (`font-display`, loaded once in
 * app/layout.tsx). Body copy stays in the sans face.
 *
 * Used by both Tailwind builds — tailwind.config.ts and
 * tailwind.legacy-home.config.ts both list this file in `content`.
 */

/** Page title — one per page (hero). */
export const H1 = 'font-display font-normal text-[clamp(38px,4vw,56px)] leading-[1.04] tracking-[-0.02em]';

/** Section heading. */
export const H2 = 'font-display font-[300] text-[clamp(30px,3.3vw,44px)] leading-[1.08] tracking-[-0.015em]';

/** Card / sub-section heading. */
export const H3 = 'font-display font-[300] text-[clamp(21px,1.9vw,25px)] leading-[1.2] tracking-[-0.01em]';

/** The sub-heading paragraph directly under an H1 or H2. */
export const LEAD = 'font-display text-[19px] leading-[1.55]';
