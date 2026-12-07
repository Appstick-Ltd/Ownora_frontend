'use client';

import { motion } from 'framer-motion';
import { Check, Layers, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import {
  EASE_OUT_QUINT,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

const APP_MODULES = [
  {
    icon: ShoppingBag,
    label: 'Purchase Tab',
    title: 'Save purchases & receipts',
    desc: 'Store prices, serial numbers, VAT, and invoice PDFs.',
    tags: ['PDF & Photo', 'Serial & SKU', 'VAT Presets'],
  },
  {
    icon: Wallet,
    label: 'Assets Tab',
    title: 'Track asset resale value',
    desc: 'Promote big items to assets and follow value over time.',
    tags: ['Purchase to Asset', 'Resale History', 'Portfolio Total'],
  },
  {
    icon: ShieldCheck,
    label: 'Warranty Tab',
    title: 'Catch expiry deadlines',
    desc: 'Track return cutoffs with 30-day and 7-day expiry alerts.',
    tags: ['Return Cutoff', '30d & 7d Alerts', 'Claim Proof'],
  },
  {
    icon: Layers,
    label: 'More Tab',
    title: 'Currencies & Pro rewards',
    desc: 'Switch USD, EUR, GBP, BDT and earn bonus Pro days.',
    tags: ['4 Currencies', 'Catalogs', '+7 Pro Days'],
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-10 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0162FD]">
            App Modules
          </p>
          <h2 className="mt-2 text-[1.5rem] sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-[-0.025em] text-[#0F172A] leading-[1.16]">
            Four core tabs
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#64748B]">
            Purchases, assets, warranties, and tools synced cleanly.
          </p>
        </Reveal>

        <StaggerGroup className="mt-7 sm:mt-11 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {APP_MODULES.map((mod) => (
            <StaggerItem key={mod.label}>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
                className="h-full rounded-2xl sm:rounded-3xl bg-[#F4F7FB] p-5 sm:p-7 flex flex-col justify-between hover:bg-[#ECF2FA] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-[#0162FD] text-white flex items-center justify-center shrink-0">
                      <mod.icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-lg bg-white px-2.5 sm:px-3 py-1 text-[11px] font-bold text-[#0162FD]">
                      {mod.label}
                    </span>
                  </div>

                  <h3 className="mt-4 sm:mt-5 text-[17px] sm:text-xl font-bold text-[#0F172A]">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 sm:mt-2 text-[13.5px] sm:text-sm text-[#475569] leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <div className="mt-4 sm:mt-6 flex flex-wrap gap-1.5 sm:gap-2">
                  {mod.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#334155]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#059669]" />
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
