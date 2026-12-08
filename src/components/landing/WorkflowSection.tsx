'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  GsapTiltCard,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

const STEPS = [
  {
    step: '01',
    stage: 'Setup',
    title: 'Set your currency & tax presets',
    body: 'Pick USD, EUR, GBP, or BDT and choose pre-configured categories, brands, and VAT rates.',
    example: 'USD · Electronics · 5% VAT',
  },
  {
    step: '02',
    stage: 'Capture',
    title: 'Save receipt & serial details',
    body: 'Log store name, final price, serial number, and attach the invoice PDF or camera photo.',
    example: 'Apple Store · Invoice.pdf',
  },
  {
    step: '03',
    stage: 'Protect',
    title: 'Track resale & expiry alerts',
    body: 'Follow asset depreciation over time and get notified 30 days and 7 days before coverage ends.',
    example: 'Alert 30d before expiry',
  },
];

export function WorkflowSection() {
  const beamRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const beam = beamRef.current;
    if (!beam) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        beam,
        { xPercent: -100, opacity: 0.2 },
        {
          xPercent: 450,
          opacity: 1,
          duration: 2.8,
          repeat: -1,
          ease: 'power1.inOut',
        },
      );
    }, beam);

    return () => ctx.revert();
  }, []);

  return (
    <section id="workflow" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
            How It Works
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            From checkout to warranty claim in minutes
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-300 leading-relaxed">
            A streamlined data pipeline built for daily online orders and
            in-store purchases.
          </p>
        </Reveal>

        {/* Animated Data Flow Connector Line (Desktop) */}
        <div className="hidden md:block relative mt-10 mb-4 h-0.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            ref={beamRef}
            aria-hidden="true"
            className="h-full w-1/4 rounded-full bg-gradient-to-r from-transparent via-sky-400 to-emerald-400 shadow-[0_0_16px_rgba(56,189,248,0.85)]"
          />
        </div>

        <StaggerGroup className="mt-8 md:mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((item) => (
            <StaggerItem key={item.step}>
              <GsapTiltCard className="group h-full p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/30 font-mono text-xs font-bold text-sky-300 group-hover:bg-[#0162FD] group-hover:text-white group-hover:border-[#0162FD] transition-all duration-300">
                      {item.step}
                    </span>
                    <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                      {item.stage}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[17px] sm:text-lg font-bold text-white group-hover:text-sky-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {item.body}
                  </p>
                </div>

                <p className="mt-5 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 font-mono text-[11px] font-medium text-sky-200">
                  {item.example}
                </p>
              </GsapTiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
