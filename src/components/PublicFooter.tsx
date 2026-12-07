'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { scrollToLandingSection } from '../lib/scroll';
import { BrandLogo } from './BrandLogo';

const PRODUCT_LINKS = [
  { label: 'App Modules', to: '/#features', hash: 'features' },
  { label: 'How It Works', to: '/#workflow', hash: 'workflow' },
  { label: 'Subscriptions', to: '/#subscriptions', hash: 'subscriptions' },
  { label: 'Download App', to: '/#download', hash: 'download' },
];

const RESOURCE_LINKS = [
  { label: 'Ownership Guides', to: '/#blog-guides', hash: 'blog-guides' },
  { label: 'Resale Calculator', to: '/#blog-guides', hash: 'blog-guides' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms of Service', to: '/terms-condition' },
  { label: 'Software License', to: '/license' },
];

export function PublicFooter() {
  const pathname = usePathname();
  const isLanding = pathname === '/';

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
    <footer
      className={`relative z-20 bg-[#EFF5FF] text-[#475569] pt-10 sm:pt-14 lg:pt-16 ${
        isLanding ? 'pb-24 md:pb-10' : 'pb-10'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] gap-7 sm:gap-10 lg:gap-14 pb-8 sm:pb-12">
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-3">
            <BrandLogo to="/" subtitle="Personal Purchase Vault" />
            <p className="max-w-[320px] text-[13px] text-[#475569] leading-relaxed">
              Save receipts, track resale value, and catch warranty deadlines
              early.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3.5">
              Product
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.to}
                    onClick={(e) => handleAnchorClick(e, item.hash)}
                    className="hover:text-[#0162FD] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3.5">
              Resources &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.to}
                    onClick={(e) => handleAnchorClick(e, item.hash)}
                    className="hover:text-[#0162FD] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white -mx-4 px-4 sm:mx-0 sm:px-6 rounded-2xl py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs text-[#64748B] text-center sm:text-left">
          <p>© 2026 Ownora. All rights reserved.</p>

          <div className="flex items-center gap-2.5">
            <Link
              href="/privacy-policy"
              className="hover:text-[#0162FD] transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/terms-condition"
              className="hover:text-[#0162FD] transition-colors"
            >
              Terms of Service
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <span>Powered by</span>
            <a
              href="https://appstick.com.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#0162FD] hover:text-[#004ED0] transition-colors"
            >
              Appstick
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
