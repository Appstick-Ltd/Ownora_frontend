'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CreditCard,
  Home,
  Layers,
  Smartphone,
} from 'lucide-react';
import {
  LANDING_SECTION_IDS,
  PUBLIC_NAV_OFFSET,
  scrollToLandingSection,
} from '../../lib/scroll';

const MOBILE_TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'features', label: 'Modules', icon: Layers },
  { id: 'subscriptions', label: 'Plans', icon: CreditCard },
  { id: 'blog-guides', label: 'Guides', icon: BookOpen },
  { id: 'download', label: 'App', icon: Smartphone },
] as const;

export function MobileAppBar() {
  const [activeId, setActiveId] = useState<string>('home');

  useEffect(() => {
    const updateActive = () => {
      if (window.scrollY < 40) {
        setActiveId('home');
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveId('download');
        return;
      }

      let current: string = 'home';
      for (const id of LANDING_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= PUBLIC_NAV_OFFSET + 90) {
          current = id;
        }
      }

      if (current === 'workflow') current = 'features';
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const handleTap = (sectionId: string) => {
    setActiveId(sectionId);
    const nextUrl = sectionId === 'home' ? '/' : `/#${sectionId}`;
    window.history.replaceState(null, '', nextUrl);
    scrollToLandingSection(sectionId, true);
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#EFF5FF]/95 backdrop-blur-md px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 gap-1">
        {MOBILE_TABS.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTap(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 px-1 text-[10px] font-bold transition-colors cursor-pointer ${
                isActive ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="mobile-dock-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#0162FD]"
                />
              ) : null}
              <tab.icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
