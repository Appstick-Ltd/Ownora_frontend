'use client';

import { Camera, FileSpreadsheet, Laptop, ShieldCheck } from 'lucide-react';
import { GsapTiltCard, Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

const CHANNELS = [
  {
    icon: FileSpreadsheet,
    badge: 'Online Orders',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    iconClass: 'bg-sky-500/15 text-sky-400 border border-sky-400/25',
    title: 'Digital Invoice PDFs',
    desc: 'Forward or attach PDF invoices right after online checkout with order tax, shipping, and seller info preserved.',
    meta: 'Amazon · Apple Store · Best Buy',
  },
  {
    icon: Camera,
    badge: 'In-Store Buys',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    iconClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-400/25',
    title: 'Paper Receipt Capture',
    desc: 'Snap thermal store receipts before the ink fades so warranty claims never get rejected for unreadable proof.',
    meta: 'Photo Vault · Instant Lookup',
  },
  {
    icon: Laptop,
    badge: 'Asset Promotion',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
    iconClass: 'bg-blue-500/15 text-blue-300 border border-blue-400/25',
    title: 'High-Value Asset Portfolio',
    desc: 'Promote laptops, OLED TVs, audio gear, and kitchen appliances into tracked assets with resale estimates.',
    meta: 'Laptops · Audio · Appliances',
  },
  {
    icon: ShieldCheck,
    badge: 'Claim Packet',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    iconClass: 'bg-amber-500/15 text-amber-300 border border-amber-400/25',
    title: 'Serial-Matched Claims',
    desc: 'Keep device serial numbers and SKUs linked directly to their purchase receipts for fast service-center verification.',
    meta: 'Serial ID · Coverage Countdown',
  },
];

export function CaptureChannelsSection() {
  return (
    <section id="channels" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
            Capture &amp; Asset Channels
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            Built for both online checkouts and store receipts
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-300 leading-relaxed">
            Whether you buy online or in person, Ownora organizes every
            receipt, serial number, and promoted asset in one structured
            portfolio.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          {CHANNELS.map((item) => (
            <StaggerItem key={item.title}>
              <GsapTiltCard className="group h-full p-5 sm:p-7 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${item.iconClass}`}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg sm:text-xl font-bold text-white group-hover:text-sky-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <p className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2 font-mono text-[11px] font-medium text-sky-200">
                  {item.meta}
                </p>
              </GsapTiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
