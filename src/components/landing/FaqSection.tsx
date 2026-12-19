'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Reveal, SectionTag, TwoTone } from './tx/TxKit';
import { usePublicFaqsQuery, usePublicSiteSettingsQuery } from '../../lib/queries';

function Caret({ open }: { open: boolean }) {
  return (
    <motion.svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      animate={{ rotate: open ? 180 : 0 }}
      transition={{ duration: 0.3 }}
      className="shrink-0 text-slate-950"
      aria-hidden="true"
    >
      <path d="M2 4.5h10L7 10z" fill="currentColor" />
    </motion.svg>
  );
}

export function FaqSection() {
  const [open, setOpen] = useState<number>(0);
  const { data: faqs, isLoading, isFetching, refetch } = usePublicFaqsQuery();
  const { data: site } = usePublicSiteSettingsQuery();
  const items = (faqs ?? []).map((f) => ({ id: f.id, q: f.question, a: f.answer }));
  const failed = faqs === null;
  const email = site?.siteEmail?.trim();

  return (
    <section id="faq" className="relative scroll-mt-24 py-8 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-1/3 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(232,241,251,.7)_70%,rgba(255,255,255,0)_100%)]" />
        <div className="absolute -left-10 bottom-4 h-56 w-[36rem] rounded-full bg-white/90 blur-3xl" />
        <div className="absolute left-1/3 top-1/3 h-48 w-[34rem] rounded-full bg-white/80 blur-3xl" />
        <div className="absolute -right-10 bottom-10 h-60 w-[40rem] rounded-full bg-white/90 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-[1200px] gap-12 px-5 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <Reveal className="flex flex-col justify-center gap-12">
          <div>
            <SectionTag>FAQ</SectionTag>
            <h2 className="mt-5 text-[1.75rem] sm:text-5xl lg:text-[3.3rem]">
              <TwoTone dark="Common Questions," soft="Quick Answers." />
            </h2>
            <p className="tx-muted mt-5 max-w-[420px] text-[17px] leading-[1.6]">
              Everything you need to know about saving purchases, tracking
              assets and catching warranty and return deadlines early.
            </p>
          </div>

          <motion.div
            whileHover={{ y: -4 }}
            className="relative overflow-hidden rounded-[32px] border border-white/80 bg-[linear-gradient(180deg,#95c4f0_0%,#b9cfe6_42%,#f3f3f3_100%)] p-8 shadow-[0_24px_44px_-30px_rgba(70,120,190,.55)]"
          >
            <div aria-hidden="true" className="absolute -bottom-8 left-6 h-24 w-64 rounded-full bg-white/80 blur-2xl" />
            <h3 className="relative text-[1.9rem]">Get More Questions?</h3>
            <p className="relative mt-1 text-[15px] text-slate-600">Contact us for more information.</p>
            <a href={email ? `mailto:${email}` : '#download'} className="tx-btn-dark relative mt-9 h-[46px] px-6 text-[15px]">
              Contact Us
            </a>
          </motion.div>
        </Reveal>

        <Reveal delay={0.1}>
          {isLoading ? (
            <ul aria-busy="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="border-b border-slate-200/90 py-7">
                  <div className="h-5 w-3/4 animate-pulse rounded-full bg-slate-100" />
                </li>
              ))}
            </ul>
          ) : items.length === 0 ? (
            <div className="rounded-[28px] bg-white/80 p-8 text-center ring-1 ring-slate-200/80">
              <p className="text-[18px] font-medium">
                {failed ? "We couldn't load the questions" : 'No questions published yet'}
              </p>
              <p className="tx-muted mt-2 text-[15px]">
                {failed ? 'Please check your connection and try again.' : 'Answers will appear here soon.'}
              </p>
              {failed ? (
                <button type="button" onClick={() => void refetch()} disabled={isFetching} className="tx-btn-dark mt-6 h-[46px] px-6 text-[15px] disabled:opacity-60">
                  {isFetching ? 'Retrying…' : 'Try again'}
                </button>
              ) : null}
            </div>
          ) : (
            <ul>
              {items.map((item, i) => {
                const isOpen = open === i;
                return (
                  <li key={item.id} className="border-b border-slate-200/90">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="flex w-full items-center justify-between gap-6 py-[26px] text-left text-[18px] font-medium tracking-tight"
                    >
                      <span>{item.q}</span>
                      <Caret open={isOpen} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          key="a"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="tx-muted pb-7 pr-8 text-[16px] leading-[1.7]">{item.a}</p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}
