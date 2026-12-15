'use client';

import {
  BellRing,
  Coins,
  FileCheck2,
  Gift,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';

const ITEMS = [
  { icon: Receipt, label: 'Receipt vault' },
  { icon: ShieldCheck, label: 'Warranty tracking' },
  { icon: TrendingUp, label: 'Asset value' },
  { icon: BellRing, label: 'Return alerts' },
  { icon: Coins, label: 'Tax & discounts' },
  { icon: FileCheck2, label: 'Claim-ready proof' },
  { icon: Wallet, label: 'Asset portfolio' },
  { icon: Gift, label: 'Referral rewards' },
];

export function FeatureMarquee() {
  // Two identical halves so the loop is seamless.
  const row = [...ITEMS, ...ITEMS];
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-slate-200/70 bg-white/60 py-4 backdrop-blur-sm [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
    >
      <div className="landing-marquee flex w-max items-center gap-10">
        {row.map((item, i) => (
          <span
            key={`${item.label}-${i}`}
            className="inline-flex items-center gap-2.5 whitespace-nowrap text-sm font-semibold text-slate-500"
          >
            <item.icon className="h-4 w-4 text-sky-500" />
            {item.label}
            <span className="ml-10 h-1 w-1 rounded-full bg-slate-300" />
          </span>
        ))}
      </div>
    </div>
  );
}
