'use client';

import {
  BellRing,
  Coins,
  FileCheck2,
  Gift,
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
    iconStyle: 'bg-sky-500/15 text-sky-400 border border-sky-400/25',
    title: 'Invoice & Receipt Vault',
    desc: 'Save online orders and in-store buys with merchant names, serial numbers, SKUs, and attached PDFs or photos.',
  },
  {
    icon: TrendingUp,
    iconStyle: 'bg-emerald-500/15 text-emerald-400 border border-emerald-400/25',
    title: 'Asset Resale Tracking',
    desc: 'Promote big-ticket electronics or appliances into tracked assets and follow resale value over time.',
  },
  {
    icon: BellRing,
    iconStyle: 'bg-amber-500/15 text-amber-300 border border-amber-400/25',
    title: 'Return & Expiry Alerts',
    desc: 'Separate short retailer return cutoffs from long warranties with automatic 30-day and 7-day reminders.',
  },
  {
    icon: Coins,
    iconStyle: 'bg-blue-500/15 text-blue-300 border border-blue-400/25',
    title: '150+ Currencies & VAT Presets',
    desc: 'Switch effortlessly across every major currency using built-in category, brand, and regional tax presets.',
  },
  {
    icon: FileCheck2,
    iconStyle: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/25',
    title: 'Instant Claim Readiness',
    desc: 'Pull up verified proof of purchase, invoice date, and device serial number in seconds at any service counter.',
  },
  {
    icon: Gift,
    iconStyle: 'bg-teal-500/15 text-teal-300 border border-teal-400/25',
    title: 'Referral Pro Rewards',
    desc: 'Invite friends using your referral code and unlock +7 bonus Ownora Pro days inside the mobile app.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
            Everything Included
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            Built to manage everything you buy
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-300 leading-relaxed">
            Replace scattered order emails and faded paper slips with one glowing
            ownership vault.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((item) => (
            <StaggerItem key={item.title}>
              <GsapTiltCard className="group h-full p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div>
                  <div
                    className={`h-11 w-11 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${item.iconStyle}`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-[17px] sm:text-lg font-bold text-white group-hover:text-sky-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </GsapTiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
