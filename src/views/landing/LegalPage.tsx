'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, FileText, Lock, Mail, Scale, Tag } from 'lucide-react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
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
  'text-[15px] leading-[1.8] text-slate-600',
  '[&_h1]:mt-9 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h1]:text-slate-950 [&_h1]:scroll-mt-24',
  '[&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-slate-950 [&_h2]:scroll-mt-24',
  '[&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-slate-900 [&_h3]:scroll-mt-24',
  '[&>*:first-child]:mt-0',
  '[&_p]:my-3',
  '[&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5',
  '[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5',
  '[&_li]:pl-1 [&_li::marker]:text-blue-500',
  '[&_a]:font-semibold [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-blue-700',
  '[&_strong]:font-bold [&_strong]:text-slate-900',
  '[&_blockquote]:my-5 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:bg-blue-50/60 [&_blockquote]:px-4 [&_blockquote]:py-3',
  '[&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left',
  '[&_hr]:my-8 [&_hr]:border-slate-200',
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

  const tabs = [
    { key: 'privacy', label: 'Privacy Policy', to: '/privacy-policy', icon: Lock },
    { key: 'terms', label: 'Terms & Conditions', to: '/terms-condition', icon: FileText },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-x-clip flex flex-col">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(1,98,253,0.09)_0%,rgba(17,181,227,0.03)_50%,transparent_70%)] blur-3xl" />
      </div>

      <PublicNavbar />

      <main className="relative z-10 flex-1">
        {/* Header */}
        <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-500 mb-5" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-blue-600 transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="font-semibold text-blue-600">{doc.title}</span>
            </nav>

            <div className="flex items-start gap-4">
              <span className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200 text-blue-600 shadow-xs">
                <Icon className="h-7 w-7" />
              </span>
              <div className="min-w-0">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
                  {doc.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-slate-400" />
                    Version <strong className="text-slate-700">{policy.version}</strong>
                  </span>
                  {policy.updatedAt ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Last updated{' '}
                      <strong className="text-slate-700">{formatDate(policy.updatedAt)}</strong>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Page switcher: two separate pages */}
            <div className="mt-7 inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-xs">
              {tabs.map((t) => (
                <Link
                  key={t.key}
                  href={t.to}
                  aria-current={section === t.key ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    section === t.key
                      ? 'ownora-blue-gradient text-white shadow-sm'
                      : 'text-slate-600 hover:text-blue-600'
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="pb-16 sm:pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 lg:gap-8 items-start">
            {prepared && prepared.toc.length > 1 ? (
              <aside className="hidden lg:block sticky top-24 rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
                  On this page
                </p>
                <ul className="space-y-1 max-h-[60vh] overflow-y-auto">
                  {prepared.toc.map((item) => (
                    <li key={item.id} style={{ paddingLeft: `${(item.level - 1) * 10}px` }}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-lg px-2 py-1 text-[13px] text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}

            <article
              className={`min-w-0 rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-[0_15px_40px_-12px_rgba(15,23,42,0.08)] ${
                prepared && prepared.toc.length > 1 ? '' : 'lg:col-span-2'
              }`}
            >
              {prepared ? (
                <div
                  className={ARTICLE_CLASS}
                  dangerouslySetInnerHTML={{ __html: prepared.html }}
                />
              ) : (
                <div className="space-y-3" aria-hidden="true">
                  <div className="h-4 w-2/3 rounded bg-slate-100 animate-pulse" />
                  <div className="h-4 w-full rounded bg-slate-100 animate-pulse" />
                  <div className="h-4 w-5/6 rounded bg-slate-100 animate-pulse" />
                </div>
              )}
            </article>
          </div>

          {/* Contact */}
          {site?.siteEmail ? (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
              <div className="rounded-2xl bg-white border border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-950">Have a question about this page?</p>
                    <p className="text-xs text-slate-500">Our team is happy to help.</p>
                  </div>
                </div>
                <a
                  href={`mailto:${site.siteEmail}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  {site.siteEmail}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          ) : null}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
