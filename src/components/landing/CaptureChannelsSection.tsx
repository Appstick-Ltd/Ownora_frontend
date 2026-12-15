'use client';

import { Camera, FileSpreadsheet, Laptop, Layers, ShieldCheck } from 'lucide-react';
import { GsapTiltCard, Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

const CHANNELS = [
  {
    icon: FileSpreadsheet,
    tint: '!bg-sky-50/90',
    badge: 'Online Orders',
    badgeClass: 'bg-sky-500/15 text-sky-700 border-sky-500/30',
    iconClass: 'bg-sky-500/15 text-sky-600 border border-sky-500/25',
    title: 'Online Purchases',
    desc: 'Mark a purchase as online, add the seller, and attach the invoice you received.',
    meta: 'Seller · Invoice · Order total',
  },
  {
    icon: Camera,
    tint: '!bg-emerald-50/90',
    badge: 'In-Store Buys',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    iconClass: 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/25',
    title: 'In-Store Purchases',
    desc: 'Photograph the paper receipt so you still have proof when the ink fades.',
    meta: 'Receipt photo · Store name',
  },
  {
    icon: Laptop,
    tint: '!bg-indigo-50/90',
    badge: 'Asset Promotion',
    badgeClass: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    iconClass: 'bg-blue-500/15 text-blue-700 border border-blue-500/25',
    title: 'Asset Portfolio',
    desc: 'Add a purchase to your assets and keep its current value up to date.',
    meta: 'Value history · Linked purchase',
  },
  {
    icon: ShieldCheck,
    tint: '!bg-amber-50/90',
    badge: 'Claim Packet',
    badgeClass: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
    iconClass: 'bg-amber-500/15 text-amber-700 border border-amber-500/25',
    title: 'Serial & Warranty Details',
    desc: 'Keep the serial number, SKU and warranty period right next to the receipt.',
    meta: 'Serial · SKU · Warranty dates',
  },
];

export function CaptureChannelsSection() {
  return (
    <section id="channels" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mx-auto text-center">
          <p className="landing-eyebrow">
            <Layers className="h-3.5 w-3.5 text-sky-600" />
            Capture &amp; Asset Channels
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.14]">
            Built for both online checkouts and store receipts
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Whether you buy online or in person, Ownora keeps every receipt,
            serial number and asset together in one place.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          {CHANNELS.map((item) => (
            <StaggerItem key={item.title}>
              <GsapTiltCard className={`group h-full p-5 sm:p-7 flex flex-col justify-between gap-5 ${item.tint}`}>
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

                  <h3 className="mt-4 text-lg sm:text-xl font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <p className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2 font-mono text-[11px] font-medium text-sky-700">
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
