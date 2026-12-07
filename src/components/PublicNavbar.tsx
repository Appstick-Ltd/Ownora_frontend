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
import { BrandLogo } from './BrandLogo';
import { ProfileMenu } from './common/ProfileMenu';

interface NavItem {
  label: string;
  to: string;
  sectionId: (typeof LANDING_SECTION_IDS)[number];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/#home', sectionId: 'home' },
  { label: 'Features', to: '/#features', sectionId: 'features' },
  { label: 'Workflow', to: '/#workflow', sectionId: 'workflow' },
  { label: 'Plans', to: '/#subscriptions', sectionId: 'subscriptions' },
  { label: 'Guides', to: '/#blog-guides', sectionId: 'blog-guides' },
  { label: 'Download', to: '/#download', sectionId: 'download' },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();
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
    const computeActive = () => {
      setScrolled(window.scrollY > 24);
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
        setActiveSection('download');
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
      setActiveSection(current);
    };

    computeActive();
    window.addEventListener('scroll', computeActive, { passive: true });
    window.addEventListener('resize', computeActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeActive);
      window.removeEventListener('resize', computeActive);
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
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-[#EFF5FF]/90 backdrop-blur-md py-2.5'
          : 'bg-[#EFF5FF] py-3 sm:py-3.5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div onClick={handleLogoClick} className="min-w-0">
          <BrandLogo to="/" subtitle="Personal Purchase Vault" />
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === '/' && activeSection === item.sectionId;

            return (
              <Link
                key={item.label}
                href={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className={`px-3.5 py-2 rounded-lg text-[13.5px] transition-colors ${
                  isActive
                    ? 'bg-white text-[#0162FD] font-bold'
                    : 'text-[#475569] font-medium hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA + Profile + Mobile Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isLoading && isAuthenticated ? (
            <ProfileMenu context="landing" />
          ) : (
            <Link
              href="/#download"
              onClick={(e) => handleSectionLinkClick(e, 'download')}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-[#0162FD] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#004ED0] active:scale-[0.98] transition-all"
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
            className="md:hidden rounded-xl bg-white p-2 text-[#0F172A] hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen ? (
        <div className="md:hidden absolute top-full inset-x-0 bg-[#EFF5FF] px-4 pt-2 pb-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === '/' && activeSection === item.sectionId;

            return (
              <Link
                key={item.label}
                href={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className={`block py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-white text-[#0162FD] font-bold'
                    : 'text-[#475569] hover:bg-white/70 hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/#download"
            onClick={(e) => handleSectionLinkClick(e, 'download')}
            className="sm:hidden mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#0162FD] px-4 py-3 text-sm font-bold text-white"
          >
            <span>Get App</span>
            <ArrowDown className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
