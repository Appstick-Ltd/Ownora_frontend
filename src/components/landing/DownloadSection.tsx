'use client';

import { BellRing, Receipt, ShieldCheck, Smartphone } from 'lucide-react';
import {
  GsapTiltCard,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

interface DownloadSectionProps {
  onStoreClick: (platform: 'Google Play' | 'App Store') => void;
}

const MOBILE_HIGHLIGHTS = [
  {
    icon: Receipt,
    iconStyle: 'bg-sky-500/15 text-sky-600 border border-sky-500/25',
    title: 'Instant Receipt Vault',
    desc: 'Invoice and warranty receipts saved with each purchase.',
  },
  {
    icon: ShieldCheck,
    iconStyle: 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/25',
    title: 'Return & Warranty Alerts',
    desc: 'Get notified when a warranty or return deadline is within 30 days.',
  },
  {
    icon: BellRing,
    iconStyle: 'bg-amber-500/15 text-amber-700 border border-amber-500/25',
    title: 'Asset Value Tracking',
    desc: 'Add purchases to assets and record their value over time.',
  },
];

export function DownloadSection({ onStoreClick }: DownloadSectionProps) {
  return (
    <section id="download" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-[#0162FD] via-[#2563eb] to-[#7c3aed] p-6 sm:p-10 lg:p-14 shadow-[0_40px_80px_-40px_rgba(37,99,235,0.7)]">
          <Reveal x={-40} y={0} className="lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3.5 py-1.5 text-xs font-semibold text-white">
              <Smartphone className="h-3.5 w-3.5" />
              <span>iOS &amp; Android App</span>
            </p>

            <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.14] !text-white">
              Protect every purchase right from your pocket
            </h2>

            <p className="text-[15px] sm:text-base text-blue-50 max-w-lg leading-relaxed">
              Save your purchases with receipts, track your assets' value, and
              get notified before return windows or warranties expire.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => onStoreClick('Google Play')}
                className="ownora-btn-secondary w-full sm:w-auto min-h-[54px] justify-center sm:justify-start gap-3 px-6 py-3 text-left cursor-pointer"
              >
                <svg
                  className="h-5 w-5 shrink-0"
                  viewBox="0 0 512 512"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M48.7 18.5c-4.8 5.2-7.7 13-7.7 23v429c0 10 2.9 17.8 7.7 23l2.4 2.4L275 272v-5.8L51.1 16.1l-2.4 2.4z"
                  />
                  <path
                    fill="#FFBA00"
                    d="M350.8 347.8l-75.8-75.8V266l75.8-75.8 1.8 1 89.8 51.1c25.7 14.6 25.7 38.5 0 53.1l-89.8 51.1-1.8 1.4z"
                  />
                  <path
                    fill="#00E676"
                    d="M275 266.2L51.1 490.1c8.4 8.9 22.3 9.9 37.9 1.1l263.6-149.8-77.6-75.2z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M275 266.2l77.6-75.2L89 41.2c-15.6-8.9-29.5-7.8-37.9 1.1L275 266.2z"
                  />
                </svg>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Get it on
                  </span>
                  <span className="block text-sm font-bold text-slate-900">
                    Google Play
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onStoreClick('App Store')}
                className="inline-flex items-center rounded-full bg-slate-950 text-white shadow-lg hover:bg-black transition-colors w-full sm:w-auto min-h-[54px] justify-center sm:justify-start gap-3 px-6 py-3 text-left cursor-pointer"
              >
                <svg
                  className="h-5 w-5 shrink-0 fill-white"
                  viewBox="0 0 384 512"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                </svg>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-300">
                    Download on the
                  </span>
                  <span className="block text-sm font-bold">App Store</span>
                </div>
              </button>
            </div>
          </Reveal>

          <StaggerGroup className="lg:col-span-5 min-w-0 space-y-3">
            {MOBILE_HIGHLIGHTS.map((row) => (
              <StaggerItem key={row.title}>
                <GsapTiltCard className="p-4 flex items-start gap-3.5">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${row.iconStyle}`}
                  >
                    <row.icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{row.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {row.desc}
                    </p>
                  </div>
                </GsapTiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
