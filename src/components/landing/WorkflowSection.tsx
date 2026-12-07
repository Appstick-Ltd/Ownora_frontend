'use client';

import { Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

const STEPS = [
  {
    step: '01',
    stage: 'Setup',
    title: 'Pick currency',
    body: 'Choose USD, EUR, GBP, or BDT with preset VAT categories.',
    example: 'USD • Electronics • 5% VAT',
  },
  {
    step: '02',
    stage: 'Purchase',
    title: 'Save receipt',
    body: 'Log store, price, serial number, and attach invoice proof.',
    example: 'Apple Store • Invoice.pdf',
  },
  {
    step: '03',
    stage: 'Protection',
    title: 'Track expiry',
    body: 'Follow resale value and get alerts before coverage ends.',
    example: 'Alert 30d before expiry',
  },
];

export function WorkflowSection() {
  return (
    <section id="workflow" className="scroll-mt-20 py-10 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl sm:rounded-3xl bg-[#F4F7FB] p-4 sm:p-8 lg:p-12">
          <Reveal className="text-center max-w-xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0162FD]">
              Workflow
            </p>
            <h2 className="mt-2 text-[1.5rem] sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-[-0.025em] text-[#0F172A] leading-[1.16]">
              Three simple steps
            </h2>
          </Reveal>

          <StaggerGroup className="mt-6 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
            {STEPS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="h-full rounded-2xl bg-white p-4 sm:p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#0162FD] font-mono text-xs font-bold text-white">
                        {item.step}
                      </span>
                      <span className="rounded-lg bg-[#EFF5FF] px-2.5 py-1 text-[11px] font-bold text-[#0162FD]">
                        {item.stage}
                      </span>
                    </div>
                    <h3 className="mt-3.5 sm:mt-4 text-base sm:text-lg font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 text-[13.5px] sm:text-sm text-[#475569] leading-relaxed">
                      {item.body}
                    </p>
                  </div>

                  <p className="mt-4 sm:mt-5 rounded-xl bg-[#F4F7FB] px-3 py-2 font-mono text-[11px] font-medium text-[#334155]">
                    {item.example}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
