'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BellRing,
  ChevronLeft,
  FileCheck2,
  Package,
  Receipt,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { Reveal, SectionTag, Stagger, StaggerChild, TwoTone } from './tx/TxKit';

const EASE = [0.22, 1, 0.36, 1] as const;

const SCENARIOS: {
  icon: LucideIcon;
  tag: string;
  title: string;
  body: string;
  grad: string;
}[] = [
  {
    icon: BellRing,
    tag: 'Return alerts',
    title: 'Never miss a return window',
    body: 'Buy headphones today and Ownora reminds you 30 days before the return deadline, so you decide in time.',
    grad: 'from-[#1f4fd0] via-[#3b82c8] to-[#9cc8ee]',
  },
  {
    icon: ShieldCheck,
    tag: 'Warranty claims',
    title: 'Claim-ready in seconds',
    body: 'The screen fails in month eleven. Open the invoice, serial number and warranty receipt right at the service counter.',
    grad: 'from-[#0b3a2c] via-[#1b7a58] to-[#8bd9b8]',
  },
  {
    icon: TrendingUp,
    tag: 'Asset value',
    title: 'Know what you still own',
    body: 'Record your laptop’s value every few months and see how much of the purchase price it has kept.',
    grad: 'from-[#3a1d7a] via-[#6a4be0] to-[#b9a8f5]',
  },
  {
    icon: Package,
    tag: 'Home & family',
    title: 'Find it years later',
    body: 'The fridge receipt and its warranty period are still one search away, long after the box is gone.',
    grad: 'from-[#7a3a0c] via-[#e0872f] to-[#f6cf93]',
  },
  {
    icon: Receipt,
    tag: 'Purchase details',
    title: 'Every detail, saved once',
    body: 'Seller, SKU, tax and discount are saved with each purchase, ready whenever you need proof.',
    grad: 'from-[#0a4a6e] via-[#1e90c8] to-[#9adcf2]',
  },
];

const CARDS: { icon: LucideIcon; who: string; tag: string; title: string; body: string; foot: string }[] = [
  { icon: BellRing, who: 'Return Alerts', tag: 'Reminders', title: 'Decide before the deadline', body: 'Set a return period per purchase and get a notification 30 days before it ends.', foot: 'Feature: 30-day alerts' },
  { icon: FileCheck2, who: 'Receipt Vault', tag: 'Proof', title: 'Proof that does not fade', body: 'Photograph the paper receipt or attach the invoice PDF, so the proof outlives the ink.', foot: 'Feature: invoice & receipt storage' },
  { icon: TrendingUp, who: 'Asset Tracking', tag: 'Value', title: 'See value over time', body: 'Add big purchases to assets and record their current value whenever it changes.', foot: 'Feature: value history' },
  { icon: ShieldCheck, who: 'Warranty Tracking', tag: 'Coverage', title: 'Know what is covered', body: 'Filter by active, expiring or expired and see exactly how long each item is covered.', foot: 'Feature: warranty status' },
  { icon: Receipt, who: 'Purchase Details', tag: 'Records', title: 'Seller, SKU, serial', body: 'Keep the serial number, SKU and seller right beside the receipt for quick claims.', foot: 'Feature: serial & SKU' },
  { icon: Package, who: 'Referral Rewards', tag: 'Rewards', title: 'Share and earn Pro days', body: 'Invite friends with your referral code and earn bonus Pro days when they join.', foot: 'Feature: referral bonus' },
];

export function ScenariosSection() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const n = SCENARIOS.length;
  const cur = SCENARIOS[i];
  const strips = (offsets: number[]) =>
    offsets.map((o) => ({ o, s: SCENARIOS[(i + o + n * 4) % n] }));
  const left = strips([-3, -2, -1]);
  const right = strips([1, 2, 3]);
  const heights = [310, 360, 410];

  const Strip = ({ s, h, g }: { s: (typeof SCENARIOS)[number]; h: number; g: number }) => (
    <div
      className={`relative hidden w-[104px] shrink-0 overflow-hidden rounded-2xl bg-gradient-to-b grayscale md:block ${s.grad}`}
      style={{ height: h, opacity: 0.85 - g * 0.12 }}
    >
      <s.icon className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-white/80" strokeWidth={1.2} />
    </div>
  );

  return (
    <section id="scenarios" className="scroll-mt-24 py-8 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionTag>Real-Life Moments</SectionTag>
            <h2 className="mt-5 max-w-[640px] text-[1.75rem] sm:text-5xl lg:text-[3.4rem]">
              <TwoTone dark="Everyday Purchases" soft="Made Worry-Free" />
            </h2>
          </div>
          <p className="tx-muted max-w-[440px] text-[17px] leading-[1.6]">
            See how Ownora helps in the moments that matter, from the return
            window to the warranty claim.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-8 sm:mt-14">
          <div className="flex items-center justify-center gap-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] md:gap-5">
            <div className="hidden items-center gap-4 md:flex">
              {left.map((x, k) => (
                <Strip key={x.o} s={x.s} h={heights[k]} g={2 - k} />
              ))}
            </div>

            <div className="relative w-full max-w-[500px] shrink-0 overflow-hidden rounded-[28px] border border-slate-200/70 shadow-[0_30px_60px_-34px_rgba(15,23,42,.5)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={i}
                  initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className={`relative flex h-[370px] flex-col justify-end bg-gradient-to-br p-4 text-white sm:h-[560px] ${cur.grad}`}
                >
                  <cur.icon className="absolute right-6 top-6 h-44 w-44 text-white/20" strokeWidth={0.8} />
                  <div className="relative rounded-2xl border border-white/20 bg-black/35 p-5 backdrop-blur-md">
                    <p className="text-[18px] leading-[1.5] text-white">{cur.body}</p>
                    <div className="mt-4 flex items-center gap-3 border-t border-white/15 pt-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900">
                        <cur.icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-[16px] font-medium">{cur.title}</p>
                        <p className="text-[13px] text-white/65">{cur.tag}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="hidden items-center gap-4 md:flex">
              {right.map((x, k) => (
                <Strip key={x.o} s={x.s} h={heights[2 - k]} g={k} />
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-3 sm:mt-10">
            <button type="button" aria-label="Previous" onClick={() => setI((v) => (v - 1 + n) % n)} className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200/80 text-slate-900 transition hover:bg-slate-300">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next" onClick={() => setI((v) => (v + 1) % n)} className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white transition hover:bg-slate-800">
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </Reveal>

        <Stagger className="mt-10 grid grid-cols-1 gap-3 sm:mt-16 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c, k) => (
            <StaggerChild key={c.who} index={k % 3}>
              <motion.div whileHover={{ y: -6 }} className="h-full rounded-[24px] bg-white p-6 shadow-[0_18px_40px_-30px_rgba(15,23,42,.35)] ring-1 ring-slate-200/70">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-blue-100 text-blue-700">
                      <c.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[17px] font-medium">{c.who}</p>
                      <p className="text-[14px] text-slate-500">{c.tag}</p>
                    </div>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow ring-1 ring-slate-200">
                    <ArrowRight className="h-4 w-4 -rotate-45" />
                  </span>
                </div>
                <h3 className="mt-8 text-[1.25rem]">{c.title}</h3>
                <p className="tx-muted mt-3 text-[16px] leading-[1.6]">{c.body}</p>
                <p className="mt-6 hidden text-[14px] text-slate-500 sm:block">{c.foot}</p>
              </motion.div>
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
