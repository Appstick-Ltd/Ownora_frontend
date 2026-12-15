'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Route } from 'lucide-react';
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
    title: 'Create your account',
    body: 'Sign in with Google or email and verify with a one-time code.',
    example: 'Google · Email OTP',
  },
  {
    step: '02',
    stage: 'Capture',
    title: 'Save receipt & serial details',
    body: 'Add the store, price, serial number, warranty and return period, and attach your invoice and warranty receipt.',
    example: 'Seller · Invoice · Serial',
  },
  {
    step: '03',
    stage: 'Protect',
    title: 'Track value & get alerts',
    body: 'Record your assets\' value over time and get notified when a warranty or return deadline is within 30 days.',
    example: 'Alert 30 days before expiry',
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
        <Reveal className="max-w-2xl mx-auto text-center">
          <p className="landing-eyebrow">
            <Route className="h-3.5 w-3.5 text-sky-600" />
            How It Works
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.14]">
            From checkout to warranty claim in minutes
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Three simple steps from signing in to staying ahead of every deadline.
          </p>
        </Reveal>

        {/* Animated Data Flow Connector Line (Desktop) */}
        <div className="hidden md:block relative mt-10 mb-4 h-0.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            ref={beamRef}
            aria-hidden="true"
            className="h-full w-1/4 rounded-full bg-gradient-to-r from-transparent via-sky-400 to-emerald-400 shadow-[0_0_16px_rgba(56,189,248,0.85)]"
          />
        </div>

        <StaggerGroup className="mt-8 md:mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((item) => (
            <StaggerItem key={item.step}>
              <GsapTiltCard className="group h-full p-5 sm:p-7 flex flex-col justify-between !bg-gradient-to-br from-white to-sky-50">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/30 font-mono text-xs font-bold text-sky-700 group-hover:bg-[#0162FD] group-hover:text-white group-hover:border-[#0162FD] transition-all duration-300">
                      {item.step}
                    </span>
                    <span className="rounded-full bg-slate-50 border border-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      {item.stage}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[17px] sm:text-lg font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>

                <p className="mt-5 rounded-xl bg-white border border-slate-200/80 px-3 py-2 font-mono text-[11px] font-medium text-sky-700">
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
