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
  Phone,
  Twitter,
  type LucideIcon,
} from 'lucide-react';
import { scrollToLandingSection } from '../lib/scroll';
import { usePublicSiteSettingsQuery } from '../lib/queries';
import { BrandLogo } from './BrandLogo';
import { AppleIcon, PlayIcon, Reveal } from './landing/tx/TxKit';

const PLATFORM_LINKS = [
  { label: 'Home', to: '/#home', hash: 'home' },
  { label: 'Features', to: '/#features', hash: 'features' },
  { label: 'How It Works', to: '/#workflow', hash: 'workflow' },
  { label: 'Pricing', to: '/#subscriptions', hash: 'subscriptions' },
  { label: 'FAQ', to: '/#faq', hash: 'faq' },
  { label: 'Download', to: '/#download', hash: 'download' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', to: '/privacy-policy', hash: undefined as string | undefined },
  { label: 'Terms & Conditions', to: '/terms-condition', hash: undefined as string | undefined },
];

export function PublicFooter() {
  const pathname = usePathname();
  const { data: site } = usePublicSiteSettingsQuery();
  const siteName = site?.siteName || 'Ownora';
  const email = site?.siteEmail?.trim() || '';
  const phone = site?.sitePhone?.trim() || '';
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
  const year = new Date().getFullYear();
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

  return (
    <footer className="relative z-20 bg-white pb-8 pt-10 sm:pt-16">
      <div className="mx-auto max-w-[1200px] px-5">
        <Reveal y={30} className="grid gap-10 lg:grid-cols-[1.35fr_0.7fr_0.7fr_1.35fr]">
          <div className="flex flex-col gap-5">
            <BrandLogo to="/" />
            <p className="max-w-[330px] text-[15px] leading-[1.65] text-[#6f7279]">{description}</p>
            {contacts.length > 0 ? (
              <ul className="space-y-2 text-[14px] text-slate-700">
                {contacts.map((c) => (
                  <li key={c.key} className="flex items-start gap-2.5">
                    <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    {c.href ? (
                      <a href={c.href} className="break-all hover:text-blue-600">{c.value}</a>
                    ) : (
                      <span>{c.value}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
            {socials.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {socials.map((x) => (
                  <a
                    key={x.label}
                    href={x.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={x.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition hover:-translate-y-0.5 hover:bg-black hover:text-white"
                  >
                    <x.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <h4 className="text-[19px] font-medium tracking-tight">Pages</h4>
            <ul className="mt-5 space-y-3.5 text-[16px] text-[#6f7279]">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.to} onClick={(e) => handleAnchorClick(e, item.hash)} className="transition-colors hover:text-slate-950">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[19px] font-medium tracking-tight">Utility</h4>
            <ul className="mt-5 space-y-3.5 text-[16px] text-[#6f7279]">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.to} onClick={(e) => handleAnchorClick(e, item.hash)} className="transition-colors hover:text-slate-950">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[28px] bg-[#f3f3f5] p-7 ring-1 ring-slate-200/70">
            <h4 className="text-[1.7rem] font-medium leading-[1.1] tracking-tight">Get the {siteName} App</h4>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#6f7279]">
              Save receipts, track asset values and get warranty and return
              alerts, on Google Play and the App Store.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={site?.appStoreUrl || '/#download'}
                onClick={(e) => (!site?.appStoreUrl ? handleAnchorClick(e, 'download') : undefined)}
                {...(site?.appStoreUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="tx-btn-dark h-11 px-4 text-[14px]"
              >
                <AppleIcon className="h-[17px] w-[17px]" /> App Store
              </Link>
              <Link
                href={site?.googlePlayUrl || '/#download'}
                onClick={(e) => (!site?.googlePlayUrl ? handleAnchorClick(e, 'download') : undefined)}
                {...(site?.googlePlayUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="tx-btn-light h-11 px-4 text-[14px]"
              >
                <PlayIcon className="h-[17px] w-[17px]" /> Google Play
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-center text-[15px] text-[#6f7279] sm:flex-row sm:text-left">
          <p>
            © {year} {siteName} • Developed &amp; operated by{' '}
            <a href="https://appstick.com.bd/" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-900 hover:text-blue-600">
              Appstick
            </a>
            . All rights reserved.
          </p>
          <p>
            A Product of{' '}
            <a href="https://appstick.com.bd/" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-900 hover:text-blue-600">
              Appstick
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
