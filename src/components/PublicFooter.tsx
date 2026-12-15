'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Twitter,
  type LucideIcon,
} from 'lucide-react';
import { scrollToLandingSection } from '../lib/scroll';
import { usePublicSiteSettingsQuery } from '../lib/queries';
import { BrandLogo } from './BrandLogo';
import { Reveal } from './landing/MotionPrimitives';

const PLATFORM_LINKS = [
  { label: 'Home', to: '/#home', hash: 'home' },
  { label: 'About Ownora', to: '/#about', hash: 'about' },
  { label: 'Core Features', to: '/#features', hash: 'features' },
  { label: 'How It Works', to: '/#workflow', hash: 'workflow' },
  { label: 'Security & Privacy', to: '/#security', hash: 'security' },
  { label: 'FAQ', to: '/#faq', hash: 'faq' },
];

const LEGAL_LINKS = [
  { label: 'Pricing & Plans', to: '/#subscriptions', hash: 'subscriptions', badge: 'PRO' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-condition' },
];

export function PublicFooter({ dark = false }: { dark?: boolean }) {
  const pathname = usePathname();
  const { data: site } = usePublicSiteSettingsQuery();
  const siteName = site?.siteName || 'Ownora';
  const email = site?.siteEmail?.trim() || '';
  const phone = site?.sitePhone?.trim() || '';
  const whatsapp = phone.replace(/[^0-9]/g, '');
  const address = site?.siteAddress?.trim() || '';

  // Contact options appear only when the admin has filled them in (General Settings).
  const contacts: {
    key: string;
    label: string;
    value: string;
    href?: string;
    icon: LucideIcon;
    tone: string;
  }[] = [
    email && {
      key: 'email',
      label: 'Email Support',
      value: email,
      href: `mailto:${email}`,
      icon: Mail,
      tone: 'bg-sky-500/15 border-sky-400/30 text-sky-400',
    },
    phone && {
      key: 'phone',
      label: 'Call Us',
      value: phone,
      href: `tel:${phone.replace(/[^0-9+]/g, '')}`,
      icon: Phone,
      tone: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
    },
    address && {
      key: 'address',
      label: 'Address',
      value: address,
      icon: MapPin,
      tone: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
    },
  ].filter(Boolean) as never;
  const storeLinks = [
    { label: 'Google Play', href: site?.googlePlayUrl },
    { label: 'App Store', href: site?.appStoreUrl },
  ].filter((x) => x.href);
  const year = new Date().getFullYear();
  const tagline = site?.siteTagline || 'Personal Purchase Vault';
  const description =
    site?.siteDescription ||
    'Save receipts, monitor asset resale value, and catch return cutoffs and warranty deadlines early.';
  const socials: { label: string; href?: string; icon: LucideIcon }[] = [
    { label: 'Facebook', href: site?.facebookUrl, icon: Facebook },
    { label: 'X (Twitter)', href: site?.twitterUrl, icon: Twitter },
    { label: 'Instagram', href: site?.instagramUrl, icon: Instagram },
    { label: 'LinkedIn', href: site?.linkedinUrl, icon: Linkedin },
  ].filter((x) => x.href);

  const handleAnchorClick = (
    e: MouseEvent<HTMLAnchorElement>,
    hash?: string,
  ) => {
    if (!hash || pathname !== '/') return;
    e.preventDefault();
    window.history.replaceState(null, '', `/#${hash}`);
    scrollToLandingSection(hash, true);
  };

  if (!dark) {
    const hasContact = contacts.length > 0;
    return (
      <footer className="relative z-20 mt-6 overflow-hidden border-t border-slate-300 bg-gradient-to-b from-[#f4f6fb] to-[#eaedf5]">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/4 h-64 w-[30rem] rounded-full bg-sky-200/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-0 h-64 w-96 rounded-full bg-violet-200/25 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal y={26} className="pt-9 pb-5 sm:pt-10">
            {/* Columns */}
            <div
              className={`grid grid-cols-2 gap-x-8 gap-y-8 ${
                hasContact ? 'lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]' : 'lg:grid-cols-[1.8fr_1fr_1fr]'
              }`}
            >
              <div className="col-span-2 lg:col-span-1 flex flex-col gap-4">
                <BrandLogo to="/" subtitle={tagline} />
                <p className="max-w-[320px] text-sm text-slate-700 leading-relaxed">
                  {description}
                </p>
                {socials.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {socials.map((x) => (
                      <a
                        key={x.label}
                        href={x.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={x.label}
                        title={x.label}
                        className="h-9 w-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-colors"
                      >
                        <x.icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-800 mb-3">
                  Product
                </h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  {PLATFORM_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.to}
                        onClick={(e) => handleAnchorClick(e, item.hash)}
                        className="hover:text-blue-600 transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-800 mb-3">
                  Legal
                </h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  {LEGAL_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.to}
                        onClick={(e) => handleAnchorClick(e, item.hash)}
                        className="hover:text-blue-600 transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {hasContact ? (
                <div className="col-span-2 lg:col-span-1">
                  <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-800 mb-3">
                    Contact
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {contacts.map((c) => (
                      <li key={c.key} className="flex items-start gap-2.5">
                        <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                        {c.href ? (
                          <a href={c.href} className="hover:text-blue-600 transition-colors break-all">
                            {c.value}
                          </a>
                        ) : (
                          <span>{c.value}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="mt-8 pt-5 border-t border-slate-300 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <p>
                © {year} {siteName} • Developed &amp; operated by{' '}
                <a
                  href="https://appstick.com.bd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-slate-800 hover:text-blue-600"
                >
                  Appstick
                </a>
                . All rights reserved.
              </p>
              <p>
                A Product of{' '}
                <a
                  href="https://appstick.com.bd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-slate-800 hover:text-blue-600"
                >
                  Appstick
                </a>
              </p>
            </div>
          </Reveal>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative z-20 bg-gradient-to-b from-[#040710]/30 via-[#03050B]/55 to-[#020409]/70 backdrop-blur-md text-slate-400 pt-14 sm:pt-18 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-sky-400/25 to-transparent mb-12" />

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-10 pb-12 ${
            contacts.length > 0 || storeLinks.length > 0
              ? 'lg:grid-cols-[1.45fr_0.9fr_0.95fr_1.35fr]'
              : 'lg:grid-cols-[1.6fr_1fr_1fr]'
          }`}
        >
          {/* Col 1: Brand + Quick Support Pills */}
          <div className="space-y-4">
            <BrandLogo to="/" subtitle={tagline} dark />
            <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed max-w-[300px]">
              {description}
            </p>

            {email || whatsapp ? (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {whatsapp ? (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.1] hover:border-sky-400/40 transition-all"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-sky-400" />
                    <span>WhatsApp</span>
                  </a>
                ) : null}
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.1] hover:border-sky-400/40 transition-all"
                  >
                    <Mail className="h-3.5 w-3.5 text-sky-400" />
                    <span>Email Us</span>
                  </a>
                ) : null}
              </div>
            ) : null}
            {socials.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {socials.map((x) => (
                  <a
                    key={x.label}
                    href={x.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={x.label}
                    title={x.label}
                    className="h-9 w-9 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-slate-300 hover:text-sky-300 hover:border-sky-400/40 hover:bg-white/[0.08] transition-colors"
                  >
                    <x.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Col 2: PLATFORM */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-[13.5px]">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.to}
                    onClick={(e) => handleAnchorClick(e, item.hash)}
                    className="hover:text-sky-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: COMPANY & ACCESS */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-4">
              Company &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-[13.5px]">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.to}
                    onClick={(e) => handleAnchorClick(e, item.hash)}
                    className="inline-flex items-center gap-2 hover:text-sky-400 transition-colors"
                  >
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="rounded-full bg-sky-500/20 border border-sky-400/40 px-2 py-0.5 text-[10px] font-extrabold text-sky-300">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: SUPPORT & CONTACT (only what the API provides) */}
          {contacts.length > 0 || storeLinks.length > 0 ? (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white mb-4">
                Support &amp; Contact
              </h4>
              <div className="space-y-3">
                {contacts.map((c) => {
                  const inner = (
                    <>
                      <span
                        className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${c.tone}`}
                      >
                        <c.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {c.label}
                        </p>
                        <p
                          className={`text-xs font-semibold text-slate-200 ${
                            c.href ? 'group-hover:text-sky-400 transition-colors' : ''
                          } ${c.key === 'address' ? 'leading-relaxed' : 'truncate'}`}
                        >
                          {c.value}
                        </p>
                      </div>
                    </>
                  );
                  return c.href ? (
                    <a key={c.key} href={c.href} className="flex items-center gap-3 group">
                      {inner}
                    </a>
                  ) : (
                    <div key={c.key} className="flex items-start gap-3">
                      {inner}
                    </div>
                  );
                })}
                {storeLinks.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {storeLinks.map((x) => (
                      <a
                        key={x.label}
                        href={x.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white hover:border-sky-400/40 hover:bg-white/[0.1] transition-all"
                      >
                        {x.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="h-px w-full bg-white/10 mb-6" />

        <div className="text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>
              © {year} {siteName} • Developed &amp; operated by{' '}
              <a
                href="https://appstick.com.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-sky-400 hover:text-sky-300 transition-colors"
              >
                Appstick
              </a>
              . All rights reserved.
            </p>
          <p>
            A Product of{' '}
            <a
              href="https://appstick.com.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-sky-400 hover:text-sky-300 transition-colors"
            >
              Appstick
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
