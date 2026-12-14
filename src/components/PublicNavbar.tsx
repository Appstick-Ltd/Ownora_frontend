'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowDown, Menu, X } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import {
  LANDING_SECTION_IDS,
  PUBLIC_NAV_OFFSET,
  scrollToLandingSection,
} from '../lib/scroll';
import { usePublicSiteSettingsQuery } from '../lib/queries';
import { BrandLogo } from './BrandLogo';
import { ProfileMenu } from './common/ProfileMenu';

interface NavItem {
  label: string;
  to: string;
  sectionId: (typeof LANDING_SECTION_IDS)[number];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/#home', sectionId: 'home' },
  { label: 'About', to: '/#about', sectionId: 'about' },
  { label: 'Features', to: '/#features', sectionId: 'features' },
  { label: 'Workflow', to: '/#workflow', sectionId: 'workflow' },
  { label: 'Security', to: '/#security', sectionId: 'security' },
  { label: 'Pricing', to: '/#subscriptions', sectionId: 'subscriptions' },
  { label: 'FAQ', to: '/#faq', sectionId: 'faq' },
];

const SECTION_TO_NAV: Record<string, string> = {
  channels: 'features',
  calculator: 'workflow',
};

export function PublicNavbar({ dark = false }: { dark?: boolean }) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();
  const { data: site } = usePublicSiteSettingsQuery();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const clickLockUntilRef = useRef<number>(0);

  useEffect(() => {
    setMenuOpen(false);
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (pathname === '/' && hash) {
      const target = hash.slice(1);
      if (LANDING_SECTION_IDS.includes(target as NavItem['sectionId'])) {
        setActiveSection(target);
      }
    } else if (pathname === '/') {
      setActiveSection('home');
    }
  }, [pathname]);

  useEffect(() => {
    let ticking = false;
    const computeActive = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 8 : y > 40));
      if (pathname !== '/') return;
      if (Date.now() < clickLockUntilRef.current) return;

      if (window.scrollY < 40) {
        setActiveSection('home');
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection('faq');
        return;
      }

      let current: string = 'home';
      for (const id of LANDING_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= PUBLIC_NAV_OFFSET + 80) {
          current = id;
        }
      }
      // Sections without a nav item keep the previous item highlighted (no flicker).
      setActiveSection(SECTION_TO_NAV[current] ?? current);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  const handleSectionLinkClick = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: NavItem['sectionId'],
  ) => {
    setMenuOpen(false);
    if (pathname !== '/') return;

    e.preventDefault();
    clickLockUntilRef.current = Date.now() + 750;
    setActiveSection(sectionId);
    const nextUrl = sectionId === 'home' ? '/' : `/#${sectionId}`;
    window.history.replaceState(null, '', nextUrl);
    scrollToLandingSection(sectionId, true);
  };

  const handleLogoClick = (e: MouseEvent<HTMLDivElement>) => {
    setMenuOpen(false);
    if (pathname !== '/') return;
    e.preventDefault();
    clickLockUntilRef.current = Date.now() + 750;
    setActiveSection('home');
    window.history.replaceState(null, '', '/');
    scrollToLandingSection('home', true);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b py-3 transition-[background-color,border-color,box-shadow] duration-300 ease-out ${dark
          ? scrolled
            ? 'bg-[#050811]/85 backdrop-blur-xl border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
            : 'bg-[#050811]/55 backdrop-blur-xl border-white/5 shadow-none'
          : scrolled
            ? 'bg-white/90 backdrop-blur-xl border-slate-200/80 shadow-2xs'
            : 'bg-[#F5F7FA]/90 backdrop-blur-xl border-slate-200/60 shadow-none'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div onClick={handleLogoClick} className="min-w-0">
          <BrandLogo
            to="/"
            subtitle={site?.siteTagline || 'Personal Purchase Vault'}
            dark={dark}
          />
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-1 rounded-full px-1.5 py-1 ${dark ? 'bg-white/[0.04] border border-white/10' : ''
            }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === '/' && activeSection === item.sectionId;

            return (
              <Link
                key={item.label}
                href={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-medium border transition-colors duration-200 ease-out ${dark
                    ? isActive
                      ? 'bg-[#0162FD]/20 text-sky-300 border-sky-400/30'
                      : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    : isActive
                      ? 'bg-blue-50 text-blue-700 border-blue-100'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA + Profile + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isLoading && isAuthenticated ? (
            <ProfileMenu context="landing" />
          ) : (
            <Link
              href="/#download"
              onClick={(e) => handleSectionLinkClick(e, 'download')}
              className={
                dark
                  ? 'hidden sm:inline-flex ownora-btn-primary px-4 py-2 text-[13px]'
                  : 'hidden sm:inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-[0.98] transition-all'
              }
            >
              <span>Get App</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className={`md:hidden rounded-xl border p-2 active:scale-95 transition-all cursor-pointer ${dark
                ? 'border-white/15 bg-white/[0.06] text-white hover:bg-white/10'
                : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
              }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen ? (
        <div
          className={`md:hidden absolute top-full inset-x-0 border-b shadow-xl px-4 pt-2.5 pb-5 space-y-1.5 ${dark
              ? 'bg-[#080E1C]/95 backdrop-blur-xl border-white/10'
              : 'bg-white border-slate-200'
            }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === '/' && activeSection === item.sectionId;

            return (
              <Link
                key={item.label}
                href={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className={`block py-3 px-4 rounded-xl text-sm font-semibold border transition-colors duration-200 ${dark
                    ? isActive
                      ? 'bg-[#0162FD]/20 text-sky-300 border-sky-400/25'
                      : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    : isActive
                      ? 'bg-blue-50 text-blue-700 border-blue-100'
                      : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/#download"
            onClick={(e) => handleSectionLinkClick(e, 'download')}
            className={
              dark
                ? 'sm:hidden mt-2 ownora-btn-primary w-full py-3 text-sm'
                : 'sm:hidden mt-2 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white'
            }
          >
            <span>Get App</span>
            <ArrowDown className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
