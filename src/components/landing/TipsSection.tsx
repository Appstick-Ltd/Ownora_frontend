'use client';

import { motion } from 'motion/react';
import { BellRing, FileCheck2, TrendingUp, type LucideIcon } from 'lucide-react';
import { Reveal, SectionTag, Stagger, StaggerChild, TwoTone } from './tx/TxKit';

const TIPS: { icon: LucideIcon; tag: string; title: string; body: string; grad: string }[] = [
  {
    icon: FileCheck2,
    tag: 'Warranty',
    title: 'Keep proof that survives a warranty claim',
    body: 'Save the invoice, serial number and warranty receipt together on the day you buy.',
    grad: 'from-[#12356b] via-[#2f6fc2] to-[#a6cdf0]',
  },
  {
    icon: BellRing,
    tag: 'Returns',
    title: 'Track the return window, not just the date',
    body: 'Add a return period to each purchase so a reminder arrives while you can still act.',
    grad: 'from-[#0a4a46] via-[#1a9a8c] to-[#9fe3d6]',
  },
  {
    icon: TrendingUp,
    tag: 'Assets',
    title: 'Record value over time, not once',
    body: 'A quick value update every few months shows how much a purchase has really kept.',
    grad: 'from-[#6b2a0a] via-[#d9772a] to-[#f4cf9c]',
  },
];

export function TipsSection() {
  return (
    <section className="relative py-8 sm:py-20">
      <div className="relative mx-auto max-w-[1200px] px-5">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionTag>Smart Tips</SectionTag>
            <h2 className="mt-5 max-w-[680px] text-[1.75rem] sm:text-5xl lg:text-[3.4rem]">
              <TwoTone dark="Simple Habits for" soft="Protected Purchases" />
            </h2>
          </div>
          <p className="tx-muted max-w-[420px] text-[17px] leading-[1.6]">
            Three small habits that make every purchase easier to prove and
            easier to protect.
          </p>
        </Reveal>

        <Stagger className="mt-7 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 md:grid-cols-3">
          {TIPS.map((t, i) => (
            <StaggerChild key={t.title} index={i}>
              <motion.article whileHover={{ y: -8 }} className="h-full rounded-[28px] bg-white p-3 shadow-[0_22px_44px_-30px_rgba(15,23,42,.4)] ring-1 ring-slate-200/70">
                <div className={`relative flex h-[150px] items-end sm:h-[300px] overflow-hidden rounded-[22px] bg-gradient-to-br p-4 ${t.grad}`}>
                  <t.icon className="absolute right-4 top-4 h-40 w-40 text-white/20" strokeWidth={0.9} />
                  <span className="relative rounded-full bg-white/90 px-4 py-1.5 text-[15px] font-medium text-slate-900">{t.tag}</span>
                </div>
                <div className="px-3 pb-3 pt-5">
                  <h3 className="text-[1.3rem] leading-snug">{t.title}</h3>
                  <p className="tx-muted mt-3 text-[16px] leading-[1.6]">{t.body}</p>
                </div>
              </motion.article>
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
