'use client';

import {
  BellRing,
  Coins,
  FileCheck2,
  Gift,
  Sparkles,
  ReceiptText,
  TrendingUp,
} from 'lucide-react';
import {
  GsapTiltCard,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

const FEATURES = [
  {
    icon: ReceiptText,
    iconStyle: 'bg-sky-500/15 text-sky-600 border border-sky-500/25',
    title: 'Invoice & Receipt Vault',
    desc: 'Save online and in-store purchases with the seller, SKU and serial number, plus your invoice and warranty receipt.',
  },
  {
    icon: TrendingUp,
    iconStyle: 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/25',
    title: 'Asset Value Tracking',
    desc: 'Add big purchases to your assets and record their current value over time.',
  },
  {
    icon: BellRing,
    iconStyle: 'bg-amber-500/15 text-amber-700 border border-amber-500/25',
    title: 'Return & Warranty Alerts',
    desc: 'Set a warranty period and a return deadline per purchase and get notified when they are within 30 days.',
  },
  {
    icon: Coins,
    iconStyle: 'bg-blue-500/15 text-blue-700 border border-blue-500/25',
    title: 'Tax & Discount Details',
    desc: 'Pick a category, brand and tax preset, add a discount, and see the subtotal, tax and total for each purchase.',
  },
  {
    icon: FileCheck2,
    iconStyle: 'bg-cyan-500/15 text-cyan-700 border border-cyan-500/25',
    title: 'Instant Claim Readiness',
    desc: 'Open the invoice, purchase date and serial number in the app when you visit a service counter.',
  },
  {
    icon: Gift,
    iconStyle: 'bg-teal-500/15 text-teal-300 border border-teal-400/25',
    title: 'Referral Pro Rewards',
    desc: 'Share your referral code and earn bonus Pro days when friends join Ownora.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mx-auto text-center">
          <p className="landing-eyebrow">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" />
            Everything Included
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.14]">
            Built to manage everything you buy
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Replace scattered order emails and faded paper slips with one glowing
            ownership vault.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((item, idx) => {
            const big = idx === 0 || idx === 5;
            const grad =
              idx === 0
                ? 'from-[#0162FD] via-[#2563eb] to-[#6d5dfc]'
                : 'from-[#0891b2] via-[#10b981] to-[#34d399]';
            return (
              <StaggerItem key={item.title} className={big ? 'lg:col-span-2' : ''}>
                <GsapTiltCard
                  className={`group h-full p-6 sm:p-7 flex flex-col ${
                    big ? `!border-transparent !bg-gradient-to-br ${grad} min-h-[230px] justify-between` : ''
                  }`}
                >
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
                      big ? 'bg-white/20 text-white border border-white/30' : item.iconStyle
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className={big ? 'mt-10' : 'mt-5'}>
                    <h3
                      className={`font-bold ${
                        big ? '!text-white text-xl sm:text-2xl' : 'text-[17px] sm:text-lg text-slate-900'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`mt-2 leading-relaxed ${
                        big ? 'text-[15px] text-white/90 max-w-md' : 'text-sm text-slate-600'
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                </GsapTiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
