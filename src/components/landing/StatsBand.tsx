'use client';

import { CountUp, Reveal } from './MotionPrimitives';

const STATS = [
  { value: '30 days', label: 'Early warranty & return alerts' },
  { value: 'Invoice + Warranty', label: 'Receipts saved with each purchase' },
  { value: '5 tabs', label: 'Home, Purchase, Assets, Warranty, More' },
  { value: 'Free Pro days', label: 'Earn bonus days when friends join' },
];

export function StatsBand() {
  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal scale={0.96} y={30}>
          <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-[#0162FD] via-[#2563eb] to-[#7c3aed] px-6 py-10 sm:px-12 sm:py-14 shadow-[0_40px_80px_-40px_rgba(37,99,235,0.7)]">
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-2xl landing-drift" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-10 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl landing-drift-slow" />
            <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-6 text-center lg:divide-x lg:divide-white/20">
              {STATS.map((s) => (
                <div key={s.label} className="px-2">
                  <p className="text-3xl sm:text-4xl font-extrabold tracking-tight !text-white">
                    <CountUp value={s.value} />
                  </p>
                  <p className="mt-1.5 text-sm text-blue-100">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
