'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Lock, Mail, Scale } from 'lucide-react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { AmbientBackground } from '../../components/landing/AmbientBackground';
import { Reveal, ScrollProgressBar } from '../../components/landing/MotionPrimitives';
import { DEFAULT_POLICY_LICENSE, formatDate } from '../../lib/format';
import { usePublicPolicyQuery, usePublicSiteSettingsQuery } from '../../lib/queries';

interface LegalPageProps {
  section: 'privacy' | 'terms';
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}

const escapeHtml = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Plain text (no tags) becomes paragraphs. */
function plainToHtml(text: string): string {
  return text
    .split(/\n{2,}|\r\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');
}

/**
 * Cleans admin-authored HTML (removes scripts/handlers/unsafe links), gives
 * headings ids and returns a table of contents. Client-only (uses DOMParser).
 */
function prepareContent(raw: string): { html: string; toc: TocItem[] } {
  const source = /<[a-z][\s\S]*>/i.test(raw) ? raw : plainToHtml(raw);
  const doc = new DOMParser().parseFromString(source, 'text/html');

  doc
    .querySelectorAll('script,style,iframe,object,embed,link,meta,form')
    .forEach((el) => el.remove());
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || name === 'style' || name === 'srcdoc') {
        el.removeAttribute(attr.name);
      } else if ((name === 'href' || name === 'src') && /^(javascript|data):/.test(val)) {
        el.removeAttribute(attr.name);
      }
    }
    if (el.tagName === 'A') {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });

  const toc: TocItem[] = [];
  const used = new Set<string>();
  doc.body.querySelectorAll('h1,h2,h3').forEach((h) => {
    const text = (h.textContent ?? '').trim();
    if (!text) return;
    let id =
      text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section';
    while (used.has(id)) id += '-x';
    used.add(id);
    h.id = id;
    toc.push({ id, text, level: Number(h.tagName[1]) });
  });

  return { html: doc.body.innerHTML, toc };
}

const ARTICLE_CLASS = [
  'text-[15px] leading-[1.85] text-slate-300',
  '[&_h1]:mt-10 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:scroll-mt-24',
  '[&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:scroll-mt-24',
  '[&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-sky-200 [&_h3]:scroll-mt-24',
  '[&>*:first-child]:mt-0',
  '[&_p]:my-3',
  '[&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5',
  '[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5',
  '[&_li]:pl-1 [&_li::marker]:text-sky-400',
  '[&_a]:font-semibold [&_a]:text-sky-400 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-sky-300',
  '[&_strong]:font-bold [&_strong]:text-white',
  '[&_blockquote]:my-5 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-sky-400 [&_blockquote]:bg-sky-400/10 [&_blockquote]:px-4 [&_blockquote]:py-3',
  '[&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-white/10 [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-white/10 [&_th]:bg-white/5 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left',
  '[&_hr]:my-8 [&_hr]:border-white/10',
  '[&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-xl',
].join(' ');

export function LegalPage({ section }: LegalPageProps) {
  const { data: livePolicy } = usePublicPolicyQuery();
  const { data: site } = usePublicSiteSettingsQuery();
  const policy = livePolicy ?? DEFAULT_POLICY_LICENSE;
  const doc = section === 'privacy' ? policy.privacyPolicy : policy.termsOfService;
  const Icon = section === 'privacy' ? Lock : Scale;

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [section]);

  const prepared = useMemo(
    () => (mounted ? prepareContent(doc.summary) : null),
    [mounted, doc.summary],
  );

  return (
    <div className="landing-theme relative min-h-screen bg-[#060914] text-slate-50 overflow-x-clip flex flex-col">
      <AmbientBackground variant="dark" />
      <ScrollProgressBar />
      <PublicNavbar dark />

      <main className="relative z-10 flex-1 overflow-x-clip">
        {/* Header */}
        <section className="pt-12 pb-8 sm:pt-18 sm:pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <nav className="flex items-center gap-2 text-xs text-slate-400 mb-5" aria-label="Breadcrumb">
                <Link href="/" className="hover:text-sky-300 transition-colors">
                  Home
                </Link>
                <span>/</span>
                <span className="font-semibold text-sky-300">{doc.title}</span>
              </nav>

              <div className="flex items-start gap-4">
                {/* <span className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 border border-sky-400/25 text-sky-300">
                  <Icon className="h-7 w-7" />
                </span> */}
                <div className="min-w-0">
                  <h1 className="text-3xl sm:text-5xl text-white">
                    <span className="ownora-text-flow">{doc.title}</span>
                  </h1>
                  {policy.updatedAt ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs sm:text-[13px] text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      Last updated{' '}
                      <strong className="text-slate-200">{formatDate(policy.updatedAt)}</strong>
                    </p>
                  ) : null}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Content */}
        <section className="pb-16 sm:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 lg:gap-8 items-start">
            {prepared && prepared.toc.length > 1 ? (
              <aside className="hidden lg:block sticky top-24 ownora-glass-card p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400 mb-2.5">
                  On this page
                </p>
                <ul className="space-y-1 max-h-[60vh] overflow-y-auto">
                  {prepared.toc.map((item) => (
                    <li key={item.id} style={{ paddingLeft: `${(item.level - 1) * 10}px` }}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-lg px-2 py-1 text-[13px] text-slate-300 hover:bg-white/[0.06] hover:text-sky-300 transition-colors"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}

            <Reveal
              className={`min-w-0 ${
                prepared && prepared.toc.length > 1 ? '' : 'lg:col-span-2'
              }`}
            >
              <article className="ownora-glass-card !overflow-visible p-6 sm:p-10 lg:p-12 min-h-[320px]">
                {prepared ? (
                  <div
                    className={ARTICLE_CLASS}
                    dangerouslySetInnerHTML={{ __html: prepared.html }}
                  />
                ) : (
                  <div className="space-y-3" aria-hidden="true">
                    <div className="h-4 w-2/3 rounded bg-white/10 animate-pulse" />
                    <div className="h-4 w-full rounded bg-white/10 animate-pulse" />
                    <div className="h-4 w-5/6 rounded bg-white/10 animate-pulse" />
                  </div>
                )}
              </article>
            </Reveal>
          </div>

          {/* Contact */}
          {site?.siteEmail ? (
            <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
              <div className="ownora-glass-card px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-300 flex items-center justify-center">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">Have a question about this page?</p>
                    <p className="text-xs text-slate-400">Our team is happy to help.</p>
                  </div>
                </div>
                <a
                  href={`mailto:${site.siteEmail}`}
                  className="ownora-btn-secondary px-4 py-2 text-sm"
                >
                  <span>{site.siteEmail}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
          ) : null}
        </section>
      </main>

      <PublicFooter dark />
    </div>
  );
}
