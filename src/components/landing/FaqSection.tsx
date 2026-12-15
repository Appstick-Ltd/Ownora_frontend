'use client';

import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { Reveal } from './MotionPrimitives';
import { usePublicFaqsQuery, usePublicSiteSettingsQuery } from '../../lib/queries';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const { data: faqs = [] } = usePublicFaqsQuery();
  const { data: site } = usePublicSiteSettingsQuery();
  const items = (faqs ?? []).map((f) => ({ id: f.id, q: f.question, a: f.answer }));
  const email = site?.siteEmail?.trim();

  if (items.length === 0) return null;
  const active = items[Math.min(Math.max(openIndex, 0), items.length - 1)];

  return (
    <section id="faq" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-[#dcebff] via-[#eceaff] to-[#d6f1ff] px-5 py-12 sm:px-10 sm:py-16 lg:px-14 shadow-[0_30px_70px_-30px_rgba(37,99,235,0.4)]">
          {/* colour washes + floating dots, all in the landing palette */}
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-violet-300/35 blur-3xl landing-drift" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-10 h-80 w-96 rounded-full bg-sky-300/45 blur-3xl landing-drift-slow" />
          <span aria-hidden="true" className="landing-float absolute left-[7%] top-[24%] h-5 w-5 rounded-full bg-violet-300/80" />
          <span aria-hidden="true" className="landing-float-slow absolute right-[17%] top-[10%] h-6 w-6 rounded-full bg-sky-300/80" />
          <span aria-hidden="true" className="landing-float absolute right-[5%] bottom-[14%] h-3 w-3 rounded-full bg-[#0162FD]/60" />
          <span aria-hidden="true" className="landing-float-slow absolute left-[30%] top-[7%] h-3.5 w-3.5 rounded-full bg-indigo-300/80" />
          <span aria-hidden="true" className="absolute left-[2.5%] bottom-[6%] h-3 w-3 rounded-full bg-emerald-300/80" />

          <Reveal className="relative text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-[-0.02em] text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
              Everything you need to know about saving purchases, tracking your
              assets and catching warranty and return deadlines early.
            </p>
          </Reveal>

          <div className="relative mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-4 lg:gap-8 items-start">
            {/* Left: question list */}
            <div className="space-y-3">
              {items.map((item, idx) => {
                const isActive = idx === openIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setOpenIndex(idx)}
                    className={`w-full rounded-xl px-5 py-4 flex items-center justify-between gap-4 text-left text-[14.5px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-[0_14px_30px_-18px_rgba(37,99,235,0.5)]'
                        : 'bg-white/45 text-slate-500 shadow-[0_8px_20px_-14px_rgba(37,99,235,0.3)] hover:bg-white/75 hover:text-slate-800'
                    }`}
                  >
                    <span>{item.q}</span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isActive ? 'text-[#0162FD] lg:translate-x-0.5' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right: answer */}
            <div key={active.id} className="landing-rise rounded-2xl bg-white p-6 sm:p-8 shadow-[0_24px_60px_-34px_rgba(37,99,235,0.45)] lg:sticky lg:top-28">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  {active.q}
                </h3>
                <span className="h-8 w-8 shrink-0 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                  <X className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
                {active.a}
              </p>
              {email ? (
                <p className="mt-6 pt-5 border-t border-slate-100 text-sm text-slate-500">
                  Still need help?{' '}
                  <a
                    href={`mailto:${email}`}
                    className="font-semibold text-[#0162FD] hover:text-blue-700"
                  >
                    Contact support
                  </a>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
