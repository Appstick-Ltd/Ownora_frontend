import type { MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { scrollToLandingSection } from '../lib/scroll';
import { BrandLogo } from './BrandLogo';

const SOLUTIONS_LINKS = [
  { label: 'Purchases & Receipts Vault', to: '/#features', hash: 'features' },
  { label: 'Asset Value & Depreciation', to: '/#features', hash: 'features' },
  { label: 'Real-Time Push Alerts', to: '/#features', hash: 'features' },
  { label: 'Multi-Currency Portfolio', to: '/#features', hash: 'features' },
  { label: 'How Ownora Works', to: '/#workflow', hash: 'workflow' },
  { label: 'Download Mobile App', to: '/#download', hash: 'download' },
];

const RESOURCE_LINKS = [
  {
    label: 'All Blog & Guides',
    to: '/#blog-guides',
    hash: 'blog-guides',
    highlight: true,
  },
  {
    label: 'Resale & Warranty Estimator',
    to: '/#blog-guides',
    hash: 'blog-guides',
    highlight: false,
  },
  {
    label: '3-Step Tracking Workflow',
    to: '/#workflow',
    hash: 'workflow',
    highlight: false,
  },
  { label: 'Privacy Policy', to: '/privacy-policy', highlight: false },
  { label: 'Terms of Service', to: '/terms-condition', highlight: false },
  { label: 'Software License', to: '/license', highlight: false },
];

export function PublicFooter() {
  const { pathname } = useLocation();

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
    <footer className="relative z-20 bg-slate-50 border-t border-slate-200 text-slate-500 pt-16 pb-7">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.1fr] gap-9 lg:gap-14 pb-12 border-b border-slate-200">
          <div className="sm:col-span-2 lg:col-span-1 flex flex-col gap-3.5">
            <BrandLogo to="/" subtitle="Smart Ownership Vault" />
            <p className="max-w-[360px] text-[13px] text-slate-600 leading-relaxed">
              The smart digital ownership &amp; warranty vault. Track purchases,
              monitor asset valuation, and catch warranty deadlines before they
              expire.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4.5">
              Solutions
            </h4>
            <ul className="space-y-3 text-[13px] text-slate-500">
              {SOLUTIONS_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={(e) => handleAnchorClick(e, item.hash)}
                    className="inline-block leading-snug hover:text-blue-600 hover:translate-x-0.5 transition-all"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4.5">
              Guides &amp; Blog
            </h4>
            <ul className="space-y-3 text-[13px] text-slate-500">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={(e) => handleAnchorClick(e, item.hash)}
                    className={`inline-block leading-snug hover:text-blue-600 hover:translate-x-0.5 transition-all ${
                      item.highlight ? 'font-bold text-slate-900' : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-slate-500 text-center sm:text-left">
          <p>© 2026 Ownora. All rights reserved.</p>

          <div className="flex items-center gap-2.5 text-xs">
            <Link
              to="/privacy-policy"
              className="hover:text-blue-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              •
            </span>
            <Link
              to="/terms-condition"
              className="hover:text-blue-600 transition-colors"
            >
              Terms of Service
            </Link>
          </div>

          <div className="flex items-center gap-1.5 text-[12.5px]">
            <span>Powered by</span>
            <a
              href="https://appstick.com.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
            >
              Appstick
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
