'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AppleIcon, PlayIcon } from './landing/tx/TxKit';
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
  { label: 'App', to: '/#about', sectionId: 'about' },
  { label: 'Features', to: '/#features', sectionId: 'features' },
  { label: 'Pricing', to: '/#subscriptions', sectionId: 'subscriptions' },
  { label: 'FAQ', to: '/#faq', sectionId: 'faq' },
  { label: 'How It Works', to: '/#workflow', sectionId: 'workflow' },
];

const SECTION_TO_NAV: Record<string, string> = {
  channels: 'features',
  calculator: 'workflow',
};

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
    <header className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`mx-auto flex max-w-[1000px] items-center justify-between gap-3 rounded-[24px] border bg-white px-3.5 py-3 transition-shadow duration-300 sm:px-4 ${
          scrolled
            ? 'border-[#e6e8ec] shadow-[0_18px_40px_-26px_rgba(15,23,42,.3)]'
            : 'border-[#e6e8ec] shadow-none'
        }`}
      >
        <div onClick={handleLogoClick} className="min-w-0 [&_img]:h-8 sm:[&_img]:h-9 [&_span]:!text-[20px] [&_span]:!font-medium sm:[&_span]:!text-[26px] [&_span]:!tracking-[-0.03em] [&_span]:text-[#1d1d22]">
          <BrandLogo to="/" />
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-3 lg:flex xl:gap-5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === '/' && activeSection === item.sectionId;
            return (
              <Link
                key={item.label}
                href={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className="relative px-2 py-2 text-[16px] tracking-[-0.01em] text-[#55565c] transition-colors hover:text-[#17171c]"
              >
                
                <span className={`relative ${isActive ? 'text-[#17171c]' : ''}`}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {!isLoading && isAuthenticated ? (
            <ProfileMenu context="landing" />
          ) : (
            <>
              <Link
                href="/#download"
                onClick={(e) => handleSectionLinkClick(e, 'download')}
                aria-label="Download on the App Store"
                className="hidden h-[52px] w-[52px] items-center sm:flex justify-center rounded-[14px] bg-[#e8e8e8] text-black transition-transform hover:-translate-y-0.5"
              >
                <AppleIcon className="h-[22px] w-[22px]" />
              </Link>
              <Link
                href="/#download"
                onClick={(e) => handleSectionLinkClick(e, 'download')}
                aria-label="Get it on Google Play"
                className="hidden h-[52px] w-[52px] items-center sm:flex justify-center rounded-[14px] bg-[#e8e8e8] text-black transition-transform hover:-translate-y-0.5"
              >
                <PlayIcon mono className="h-[22px] w-[22px]" />
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-slate-200 bg-white text-slate-900 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="mx-auto mt-2 max-w-[1000px] rounded-[26px] border border-slate-200 bg-white p-3 shadow-xl lg:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === '/' && activeSection === item.sectionId;
              return (
                <Link
                  key={item.label}
                  href={item.to}
                  onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                  className={`block rounded-2xl px-4 py-3 text-[15px] ${isActive ? 'bg-slate-100 font-medium text-slate-950' : 'text-slate-600'}`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/#download"
              onClick={(e) => handleSectionLinkClick(e, 'download')}
              className="mt-2 block rounded-2xl bg-[#28272d] px-4 py-3 text-center text-[15px] font-medium text-white"
            >
              Download the App
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
