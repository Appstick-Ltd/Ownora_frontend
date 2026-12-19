'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Armchair, Briefcase, Gem, Laptop, Lock, type LucideIcon } from 'lucide-react';
import { Reveal, SectionTag, TwoTone } from './tx/TxKit';

const EASE = [0.22, 1, 0.36, 1] as const;

const TABS: {
  key: string;
  label: string;
  icon: LucideIcon;
  grad: string;
  copy: string;
  stat: string;
  statLabel: string;
}[] = [
  {
    key: 'gadgets',
    label: 'Gadget Lovers',
    icon: Laptop,
    grad: 'from-[#06142e] via-[#0b2a5c] to-[#1d5bff]',
    copy: 'Keep serial numbers, invoices and warranty receipts for every device, ready the moment you visit a service counter.',
    stat: '30 days',
    statLabel: 'alert before every deadline',
  },
  {
    key: 'home',
    label: 'Families',
    icon: Armchair,
    grad: 'from-[#2b1305] via-[#7a3a0c] to-[#e8923a]',
    copy: 'Appliances and big-ticket buys are easy to find years later, with the receipt and warranty period attached.',
    stat: '1 vault',
    statLabel: 'for every household purchase',
  },
  {
    key: 'collectors',
    label: 'Collectors',
    icon: Gem,
    grad: 'from-[#0a2a1d] via-[#116148] to-[#38c79a]',
    copy: 'Record the current value of each asset over time and see what your collection is really worth.',
    stat: 'Value history',
    statLabel: 'recorded for every asset',
  },
  {
    key: 'work',
    label: 'Freelancers',
    icon: Briefcase,
    grad: 'from-[#1a0b33] via-[#4b1d96] to-[#8b5cf6]',
    copy: 'Save the invoice, seller, tax and discount for work gear, so the proof you need is always one tap away.',
    stat: 'Tax & discount',
    statLabel: 'saved with each purchase',
  },
];

export function PersonaSection() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const tab = TABS[active];

  return (
    <section id="security" className="scroll-mt-24 px-4 py-10 sm:py-16">
      <div className="tx-panel mx-auto max-w-[1200px] px-4 py-9 sm:px-10 sm:py-20">
        <Reveal className="text-center">
          <SectionTag>Built for Every Buyer</SectionTag>
          <h2 className="mx-auto mt-5 max-w-[760px] text-[1.75rem] sm:text-5xl lg:text-[3.3rem]">
            <TwoTone dark="Personal protection for" soft="the way you buy." />
          </h2>
          <p className="tx-muted mx-auto mt-5 max-w-[600px] text-[17px] leading-[1.6]">
            Whether you shop online, in store or collect valuable things,
            Ownora adapts to the way you keep your purchases.
          </p>
        </Reveal>

        <div className="mt-6 flex justify-center sm:mt-10">
          <div role="tablist" className="relative flex max-w-full flex-wrap justify-center gap-1 rounded-full bg-white p-1.5 shadow-[0_8px_24px_-14px_rgba(30,64,175,.4)] ring-1 ring-slate-200/80">
            {TABS.map((t, i) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className="relative rounded-full px-4 py-2.5 text-[14px] font-medium transition-colors sm:px-5 sm:text-[16px]"
              >
                {i === active ? (
                  <motion.span
                    layoutId="persona-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#6094cd]"
                  />
                ) : null}
                <span className={`relative ${i === active ? 'text-white' : 'text-slate-800'}`}>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[32px] sm:rounded-[40px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab.key}
              initial={reduce ? false : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.45, ease: EASE }}
              className={`relative flex min-h-[240px] items-end overflow-hidden bg-gradient-to-br p-6 text-white sm:min-h-[600px] sm:p-12 ${tab.grad}`}
            >
              <motion.div
                aria-hidden="true"
                animate={reduce ? undefined : { y: [0, -14, 0], rotate: [0, 3, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-[6%] top-[10%]"
              >
                <tab.icon className="h-[170px] w-[170px] text-white/15 sm:h-[380px] sm:w-[380px]" strokeWidth={0.8} />
              </motion.div>
              <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_20%,rgba(255,255,255,.16),transparent)]" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative max-w-[460px]">
                <p className="text-[20px] leading-[1.5] text-white/95">{tab.copy}</p>
                <p className="mt-6 flex items-baseline gap-3">
                  <span className="text-[3.6rem] font-medium leading-none tracking-tight">{tab.stat}</span>
                  <span className="text-[14px] text-white/75">{tab.statLabel}</span>
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-7 flex items-center justify-center gap-2 text-center text-[14px] text-slate-500">
          <Lock className="h-4 w-4 text-slate-700" />
          Sign in with Google or an email OTP. Your vault is visible only to your account.
        </p>
      </div>
    </section>
  );
}
