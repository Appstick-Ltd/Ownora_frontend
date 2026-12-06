import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, Menu, X } from 'lucide-react';
import {
  LANDING_SECTION_IDS,
  PUBLIC_NAV_OFFSET,
  scrollToLandingSection,
} from '../lib/scroll';
import { BrandLogo } from './BrandLogo';

interface NavItem {
  label: string;
  to: string;
  sectionId: (typeof LANDING_SECTION_IDS)[number];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/#home', sectionId: 'home' },
  { label: 'Features', to: '/#features', sectionId: 'features' },
  { label: 'How It Works', to: '/#workflow', sectionId: 'workflow' },
  { label: 'Blog & Guides', to: '/#blog-guides', sectionId: 'blog-guides' },
  { label: 'Download', to: '/#download', sectionId: 'download' },
];

export function PublicNavbar() {
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const clickLockUntilRef = useRef<number>(0);

  useEffect(() => {
    setMenuOpen(false);
    if (pathname === '/' && hash) {
      const target = hash.slice(1);
      if (LANDING_SECTION_IDS.includes(target as NavItem['sectionId'])) {
        setActiveSection(target);
      }
    } else if (pathname === '/') {
      setActiveSection('home');
    }
  }, [pathname, hash]);

  useEffect(() => {
    const computeActive = () => {
      setScrolled(window.scrollY > 36);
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
      className={`sticky top-0 z-40 transition-all duration-300 backdrop-blur-xl ${
        scrolled
          ? 'bg-white/95 border-b border-slate-200 shadow-sm shadow-slate-900/5 py-2.5'
          : 'bg-white/85 border-b border-slate-200/70 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        <div onClick={handleLogoClick}>
          <BrandLogo to="/" subtitle="Smart Ownership Vault" />
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === '/' && activeSection === item.sectionId;

            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className={`relative px-3.5 py-2 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-600 font-semibold hover:text-blue-600 hover:bg-blue-600/6'
                }`}
              >
                {item.label}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 right-3.5 -bottom-1 h-[3px] rounded-full bg-blue-600"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            to="/#download"
            onClick={(e) => handleSectionLinkClick(e, 'download')}
            className="hidden sm:inline-flex items-center gap-2.5 rounded-xl ownora-blue-gradient pl-4.5 pr-3.5 py-2.5 text-[13px] font-bold text-white shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/35 transition-all"
          >
            <span>Download App</span>
            <span className="h-5 w-5 rounded-full bg-white/25 flex items-center justify-center">
              <ArrowDown className="h-3 w-3 text-white stroke-[2.5]" />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="md:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen ? (
        <div className="md:hidden absolute top-full inset-x-0 bg-white border-b border-slate-200 shadow-xl px-5 py-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === '/' && activeSection === item.sectionId;

            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleSectionLinkClick(e, item.sectionId)}
                className={`block py-2.5 px-3 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2">
            <Link
              to="/#download"
              onClick={(e) => handleSectionLinkClick(e, 'download')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl ownora-blue-gradient px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/25"
            >
              <span>Download App</span>
              <ArrowDown className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
