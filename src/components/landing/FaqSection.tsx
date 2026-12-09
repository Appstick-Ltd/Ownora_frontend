'use client';

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';
import { usePublicFaqsQuery } from '../../lib/queries';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const { data: faqs = [] } = usePublicFaqsQuery();
  const items = (faqs ?? []).map((f) => ({ id: f.id, q: f.question, a: f.answer }));

  if (items.length === 0) return null;

  return (
    <section id="faq" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 border border-sky-400/30 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Frequently Asked Questions</span>
          </span>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            Questions, answered clearly
          </h2>

          <p className="text-[15px] sm:text-base text-slate-300 leading-relaxed">
            Everything you need to know about saving receipt PDFs, tracking
            resale depreciation, and catching warranty expiries early.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 sm:mt-12 max-w-3xl mx-auto space-y-3.5">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <StaggerItem key={item.id}>
                <div
                  className={`ownora-glass-card transition-all ${isOpen ? '!border-sky-400/50 bg-[#131F38]/90' : ''
                    }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full min-h-[58px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left text-[15px] sm:text-base font-bold text-white hover:text-sky-300 transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4.5 w-4.5 shrink-0 transition-transform duration-250 ${isOpen ? 'rotate-180 text-sky-400' : 'text-slate-400'
                        }`}
                    />
                  </button>

                  {isOpen ? (
                    <div className="px-5 sm:px-6 pb-5 pt-0.5 text-sm sm:text-[15px] text-slate-300 leading-relaxed border-t border-white/10">
                      <div className="pt-3.5">{item.a}</div>
                    </div>
                  ) : null}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
