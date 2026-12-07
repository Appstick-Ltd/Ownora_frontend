'use client';

import { BellRing, Receipt, ShieldCheck, Smartphone } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

interface DownloadSectionProps {
  onStoreClick: (platform: 'Google Play' | 'App Store') => void;
}

const MOBILE_HIGHLIGHTS = [
  {
    icon: Receipt,
    title: 'Instant Receipt Vault',
    desc: 'PDF invoices & photos saved safely.',
  },
  {
    icon: ShieldCheck,
    title: 'Warranty Alerts',
    desc: 'Reminders 30d & 7d before expiry.',
  },
  {
    icon: BellRing,
    title: '4 Currencies',
    desc: 'USD, EUR, GBP & BDT supported.',
  },
];

export function DownloadSection({ onStoreClick }: DownloadSectionProps) {
  return (
    <section id="download" className="scroll-mt-20 pt-6 pb-12 sm:pt-10 sm:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-2xl sm:rounded-3xl bg-[#EFF5FF] text-[#0F172A] p-5 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#0162FD]">
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile App</span>
              </p>

              <h2 className="text-[1.5rem] sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-[-0.025em] leading-[1.16] text-[#0F172A]">
                Ownora in your pocket
              </h2>

              <p className="text-sm sm:text-base text-[#475569] max-w-md leading-relaxed">
                Scan receipts, track resale value, and catch warranty deadlines
                on iOS &amp; Android.
              </p>

              <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStoreClick('Google Play')}
                  className="w-full sm:w-auto min-h-[54px] inline-flex items-center justify-center sm:justify-start gap-3 rounded-xl bg-white px-5 py-3 text-left text-[#0F172A] hover:bg-white/80 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <svg
                    className="h-5 w-5 shrink-0"
                    viewBox="0 0 512 512"
                    xmlns="http://www.w3.org/2000/svg"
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
                    <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Get it on
                    </span>
                    <span className="block text-sm font-bold">Google Play</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onStoreClick('App Store')}
                  className="w-full sm:w-auto min-h-[54px] inline-flex items-center justify-center sm:justify-start gap-3 rounded-xl bg-[#0162FD] px-5 py-3 text-left text-white hover:bg-[#004ED0] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <svg
                    className="h-5 w-5 shrink-0 fill-white"
                    viewBox="0 0 384 512"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                  </svg>
                  <div>
                    <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-blue-100">
                      Download on the
                    </span>
                    <span className="block text-sm font-bold">App Store</span>
                  </div>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0 space-y-3">
              {MOBILE_HIGHLIGHTS.map((row) => (
                <div
                  key={row.title}
                  className="rounded-2xl bg-white p-3.5 sm:p-4 flex items-start gap-3.5"
                >
                  <div className="h-9 w-9 rounded-xl bg-[#EFF5FF] text-[#0162FD] flex items-center justify-center shrink-0">
                    <row.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{row.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{row.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
