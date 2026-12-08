import { H1, H2, LEAD } from '@/components/type';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import { articleSchema, breadcrumbSchema, faqSchema, graph } from '@/lib/schema';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CTA from '@/components/CTA';
import { OnThisPage, ReadingProgress } from '@/components/ReadingProgress';
import { blogPosts, type BlogPost, type ContentBlock } from '@/data/blogs';

/**
 * Article page, rebuilt on the Harvin palette.
 *
 * Content comes from data/blogs.ts, which stores each section as either a plain
 * string or an array of ContentBlocks (subheading / list / image / cta). Both
 * shapes are handled by `Blocks` below, so a post written either way renders.
 *
 * Prose carries inline **bold** markers rather than HTML, so `Rich` splits on
 * them instead of injecting markup — no dangerouslySetInnerHTML, which matters
 * because this content was authored elsewhere.
 */

const bySlug = (slug: string) => blogPosts.find((p) => p.slug === slug);

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const post = bySlug((await params).slug);
  if (!post) return {};
  return {
    /* the root template already appends the brand — repeating it here gives
       "Title | Harvin | Harvin" */
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    /* Names the site card explicitly for posts with no artwork of their own.
       A page-level generateMetadata that declares `openGraph` does NOT inherit
       the app/opengraph-image.tsx file convention the way a layout does, so
       omitting `images` here left those posts with no social card at all.
       `post.image` is '' (not undefined) on such posts, hence `||`. */
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.image || '/opengraph-image'],
    },
  };
}

/** **bold** → <strong>. Splitting beats injecting HTML for foreign content. */
const RICH_LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

/**
 * Blog prose supports **bold** and [label](/path) links.
 *
 * The link form used to fall through as literal text — six of them were on
 * live posts, including a "[Contact us](…)" that readers saw as raw markdown —
 * so both forms are captured in one split. Internal targets go through Link so
 * they stay client-side navigations and read as internal links to a crawler;
 * external ones open in a new tab.
 */
function Rich({ text }: { text: string }) {
  const linkCls =
    'font-medium text-slate-900 underline decoration-slate-400 underline-offset-4 transition-colors hover:decoration-slate-900 dark:text-white dark:decoration-slate-400 dark:hover:decoration-white';

  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-semibold text-slate-900 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }

        const link = RICH_LINK.exec(part);
        if (link) {
          const [, label, href] = link;
          return href.startsWith('/') ? (
            <Link key={i} href={href} className={linkCls}>
              {label}
            </Link>
          ) : (
            <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
              {label}
            </a>
          );
        }

        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function Blocks({ content }: { content: string | ContentBlock[] }) {
  const blocks: ContentBlock[] = typeof content === 'string' ? [content] : content;

  return (
    <>
      {blocks.map((b, i) => {
        if (typeof b === 'string') {
          return (
            <p key={i} className="mt-5 text-[17.5px] leading-[1.7] text-slate-700 first:mt-0 dark:text-slate-300">
              <Rich text={b} />
            </p>
          );
        }

        if (b.type === 'subheading') {
          return (
            <h3
              key={i}
              className="mt-9 font-display font-[300] text-[24px] leading-[1.25] text-slate-900 dark:text-white"
            >
              {b.text}
            </h3>
          );
        }

        if (b.type === 'list') {
          const List = b.ordered ? 'ol' : 'ul';
          return (
            <List key={i} className="mt-5 space-y-2.5">
              {b.items.map((it, n) => (
                <li key={n} className="flex gap-3 text-[18px] leading-[1.6] text-slate-600 dark:text-slate-300">
                  <span
                    aria-hidden="true"
                    className="mt-[12px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-slate-400 dark:bg-slate-400"
                  />
                  <span className="min-w-0">
                    {b.ordered && <span className="mr-1.5 font-semibold text-slate-500 dark:text-slate-400">{n + 1}.</span>}
                    <Rich text={it} />
                  </span>
                </li>
              ))}
            </List>
          );
        }

        if (b.type === 'table') {
          return (
            <div key={i} className="mt-7 overflow-x-auto rounded-card border border-slate-200 dark:border-rule">
              <table className="w-full min-w-[480px] border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-rule dark:bg-white/[0.03]">
                    {b.head.map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-rule">
                  {b.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c} className={`px-4 py-3 leading-[1.5] ${c === 0 ? 'font-medium text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                          <Rich text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (b.type === 'image') {
          return (
            <figure key={i} className="mt-8 overflow-hidden rounded-card border border-slate-200 dark:border-rule">
              <img src={b.src} alt={b.alt ?? ''} loading="lazy" className="h-auto w-full object-cover" />
            </figure>
          );
        }

        // cta
        return (
          <Link
            key={i}
            href={b.href ?? '/data-building' /* was /platform, now hidden */}
            className="mt-8 flex items-center gap-3 border-y border-slate-200 py-4 transition-colors hover:border-slate-400 dark:border-rule dark:hover:border-slate-400"
          >
            <span className="min-w-0 flex-1 text-[17px] font-medium leading-[1.5] text-slate-900 dark:text-white">
              {b.text}
            </span>
            <ArrowRight size={16} strokeWidth={2.4} className="flex-shrink-0 text-ember-600 dark:text-ember-400" />
          </Link>
        );
      })}
    </>
  );
}

const anchor = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Author mark. Brand marks are shown whole on a tile, never cropped into a circle. */
function AuthorMark({ post, size = 44 }: { post: BlogPost; size?: number }) {
  return (
    <span
      className="grid flex-shrink-0 place-items-center rounded-xl border border-slate-200 bg-pure dark:border-white/[0.1] dark:bg-white/[0.06]"
      style={{ width: size, height: size }}
    >
      <img src={post.author.image} alt="" aria-hidden="true" className="h-[62%] w-[62%] object-contain" />
    </span>
  );
}

function RelatedCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-pure shadow-[0_18px_44px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_54px_rgba(15,23,42,0.10)] dark:border-white/[0.08] dark:bg-[#0E0D0B] dark:shadow-none"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-sand-100">
        <img
          src={post.cardImage || post.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ember-500 dark:text-ember-400">{post.category}</span>
        <h3 className="mt-2 font-display text-[21px] font-[300] leading-[1.2] text-slate-900 dark:text-white">{post.title}</h3>
        <span className="mt-auto flex items-center gap-1.5 pt-4 text-[13px] font-semibold text-slate-700 dark:text-slate-300">
          Read <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export default async function BlogPostPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const post = bySlug((await params).slug);
  if (!post) notFound();

  /* Same category first, then anything — so a thin category still fills out. */
  const related = [
    ...blogPosts.filter((p) => p.slug !== post.slug && p.category === post.category),
    ...blogPosts.filter((p) => p.slug !== post.slug && p.category !== post.category),
  ].slice(0, 3);
  const toc = post.content.sections.map((sec) => ({ id: anchor(sec.heading), label: sec.heading }));

  return (
    // Follows the site theme like the rest of the site: sand in light mode, near-black in dark.
    <div className="min-h-screen bg-sand-100 text-slate-900 transition-colors duration-300 dark:bg-[#040404] dark:text-white">
      <JsonLd
        data={graph(
          articleSchema({
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            date: post.date,
            image: post.image || undefined,
            author: post.author.name,
          }),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          ...(post.faq?.length ? [faqSchema(post.faq)] : []),
        )}
      />
      <ReadingProgress />
      <Navbar />

      <article>
        {/* ═══ HEADER ══════════════════════════════════════════════════════ */}
        <header className="relative isolate overflow-hidden border-b border-slate-200 px-4 pb-12 pt-32 dark:border-white/[0.06] sm:px-6 lg:px-8 lg:pt-36">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_20%,rgb(var(--ember-500)/0.07),transparent_45%),radial-gradient(circle_at_85%_60%,rgb(var(--ember-500)/0.05),transparent_50%)] dark:bg-[radial-gradient(circle_at_18%_20%,rgb(var(--ember-500)/0.16),transparent_45%)]"
          />
          <div className="mx-auto max-w-[1180px]">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400 animate-fade-up">
              <Link href="/blog" className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-slate-900 dark:hover:text-white">
                <ArrowLeft size={13} strokeWidth={2.4} /> Blog
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold uppercase tracking-[0.14em] text-ember-500 dark:text-ember-400">{post.category}</span>
            </nav>

            <div className="mt-6 grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
              <div>
                <h1 className={`${H1} text-slate-900 animate-fade-up [animation-delay:80ms] [animation-fill-mode:both] dark:text-white`}>{post.title}</h1>
                <p className={`${LEAD} mt-5 max-w-[620px] text-slate-600 animate-fade-up [animation-delay:160ms] [animation-fill-mode:both] dark:text-slate-300`}>{post.excerpt}</p>
                <div className="mt-8 flex flex-wrap items-center gap-4 animate-fade-up [animation-delay:240ms] [animation-fill-mode:both]">
                  <AuthorMark post={post} />
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-slate-900 dark:text-white">{post.author.name}</p>
                    <p className="flex flex-wrap items-center gap-x-3 text-[13.5px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5"><Calendar size={12} strokeWidth={2} />{post.date}</span>
                      <span className="flex items-center gap-1.5"><Clock size={12} strokeWidth={2} />{post.readTime}</span>
                    </p>
                  </div>
                </div>
              </div>

              {!post.hideHeroImage && post.image && (
                <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-sand-100 dark:border-white/[0.08] shadow-[0_24px_60px_rgba(15,23,42,0.14)] animate-fade-up [animation-delay:200ms] [animation-fill-mode:both] dark:border-white/[0.08]">
                  <img src={post.image} alt="" loading="eager" className="h-auto w-full object-cover" />
                </figure>
              )}
            </div>
          </div>
        </header>

        {/* ═══ BODY: contents rail + reading column ════════════════════════ */}
        <div className="px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:block">
              <div className="sticky top-28">
                <OnThisPage items={toc} />
                <a
                  href="/data-building"
                  className="mt-8 block rounded-xl border border-slate-200 bg-pure p-4 transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/20"
                >
                  <span className="text-[13px] font-semibold text-slate-900 dark:text-white">Try it on your market</span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-slate-500 dark:text-slate-400">See the companies your database misses.</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-ember-600 dark:text-ember-400">
                    Start free <ArrowRight size={12} />
                  </span>
                </a>
              </div>
            </aside>

            <div id="post-body" className="min-w-0 max-w-[720px]">
              <Blocks content={post.content.introduction} />

              {post.content.sections.map((sec) => (
                <section key={sec.heading} id={anchor(sec.heading)} className="mt-12 scroll-mt-28">
                  <h2 className="font-display text-[clamp(24px,2.2vw,30px)] font-[300] leading-[1.15] tracking-[-0.015em] text-slate-900 dark:text-white">
                    {sec.heading}
                  </h2>
                  <div className="mt-4">
                    <Blocks content={sec.content} />
                  </div>
                </section>
              ))}

              {/* ── Author ─────────────────────────────────────────────────── */}
              <aside className="mt-14 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-pure p-6 dark:border-white/[0.08] dark:bg-white/[0.03] sm:flex-row sm:items-start">
                <AuthorMark post={post} size={52} />
                <div className="min-w-0">
                  <p className="text-[16px] font-semibold text-slate-900 dark:text-white">{post.author.name}</p>
                  <p className="text-[13.5px] text-slate-500 dark:text-slate-400">{post.author.role}</p>
                  <p className="mt-3 text-[15.5px] leading-[1.6] text-slate-600 dark:text-slate-300">{post.author.bio}</p>
                </div>
              </aside>
            </div>
          </div>
        </div>

        {/* ═══ RELATED ═════════════════════════════════════════════════════ */}
        {related.length > 0 && (
          <section className="border-t border-slate-200 px-4 py-14 dark:border-white/[0.06] sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-[1180px]">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ember-500 dark:text-ember-400">Keep reading</p>
              <h2 className={`${H2} mt-3 mb-8 text-slate-900 dark:text-white`}>More on finding the right companies</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {related.map((p) => (
                  <RelatedCard key={p.slug} post={p} />
                ))}
              </div>
            </div>
          </section>
        )}
      </article>

      <CTA />
      <Footer />
    </div>
  );
}
