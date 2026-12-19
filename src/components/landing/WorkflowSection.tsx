'use client';

import { motion, useReducedMotion } from 'motion/react';
import { BellRing, Camera, FileText, Plus, ShieldCheck } from 'lucide-react';
import { Float, Reveal, SectionTag, Stagger, StaggerChild, StoreButtons, TwoTone } from './tx/TxKit';

const EASE = [0.22, 1, 0.36, 1] as const;

function StepCopy({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="px-2">
      <h3 className="text-[1.4rem]">
        {n} : {title}
      </h3>
      <p className="tx-muted mt-2 text-[16px] leading-[1.6]">{body}</p>
    </div>
  );
}

export function WorkflowSection({
  onStoreClick,
}: {
  onStoreClick: (p: 'Google Play' | 'App Store') => void;
}) {
  const reduce = useReducedMotion();
  const cards = [
    { name: 'invoice.pdf', rot: -10, x: -64, color: 'from-sky-300 to-blue-500' },
    { name: 'receipt.jpg', rot: -2, x: 0, color: 'from-emerald-300 to-teal-500' },
    { name: 'warranty.jpg', rot: 9, x: 64, color: 'from-amber-300 to-orange-500' },
  ];

  return (
    <section id="workflow" className="relative scroll-mt-24 py-8 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[linear-gradient(180deg,rgba(232,241,251,.7),rgba(255,255,255,0))] [mask-image:linear-gradient(90deg,transparent,#000_25%,#000_75%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px] px-5">
        <Reveal className="text-center">
          <SectionTag>How It Works</SectionTag>
          <h2 className="mx-auto mt-5 max-w-[700px] text-[1.75rem] sm:text-5xl lg:text-[3.4rem]">
            <TwoTone dark="From Purchase to" soft="Peace of Mind in Seconds" />
          </h2>
          <p className="tx-muted mx-auto mt-5 max-w-[560px] text-[17px] leading-[1.6]">
            Follow these three simple steps to start protecting everything you buy.
          </p>
        </Reveal>

        <Stagger className="mt-8 grid grid-cols-1 gap-x-5 gap-y-8 sm:mt-14 sm:gap-y-12 lg:grid-cols-3">
          {/* 1 */}
          <StaggerChild className="flex flex-col gap-5" index={0}>
            <motion.div whileHover={{ y: -6 }} className="tx-dots relative flex h-[210px] items-center justify-center overflow-hidden rounded-[36px] sm:h-[360px] border border-slate-100 bg-gradient-to-b from-white to-[#eef5ff]">
              <Float y={8} duration={5} className="relative h-[220px] w-[240px] max-sm:scale-[.62]">
                {cards.map((c, i) => (
                  <motion.div
                    key={c.name}
                    initial={reduce ? false : { opacity: 0, y: 60, rotate: 0, x: 0 }}
                    whileInView={{ opacity: 1, y: 0, rotate: c.rot, x: c.x }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.9, delay: 0.2 + i * 0.12, ease: EASE }}
                    className={`absolute left-1/2 top-4 h-[190px] w-[130px] -translate-x-1/2 rounded-2xl bg-gradient-to-br p-3 text-white shadow-[0_20px_30px_-14px_rgba(15,23,42,.5)] ring-4 ring-white ${c.color}`}
                  >
                    <FileText className="h-6 w-6" />
                    {i === 2 ? (
                      <p className="absolute inset-x-3 bottom-3 truncate text-[11px] font-semibold">{c.name}</p>
                    ) : null}
                  </motion.div>
                ))}
              </Float>
            </motion.div>
            <StepCopy n={1} title="Create your vault" body="Sign in with Google or your email and add your first purchase." />
          </StaggerChild>

          {/* 2 */}
          <StaggerChild className="flex flex-col gap-5 lg:order-none" index={1}>
            <div className="px-2 lg:order-1">
              <StepCopy n={2} title="Save receipt & serial" body="Attach the invoice and warranty receipt, then add serial number, tax and discount." />
            </div>
            <motion.div whileHover={{ y: -6 }} className="tx-dots relative flex h-[210px] items-center justify-center overflow-hidden rounded-[36px] sm:h-[360px] border border-slate-100 bg-gradient-to-b from-white to-[#eef5ff] lg:order-2">
              <div className="w-[250px] max-w-[calc(100%-2rem)] space-y-3 max-sm:scale-[.74]">
                <div className="rounded-2xl bg-white p-3 shadow-[0_14px_26px_-16px_rgba(30,64,175,.55)] ring-1 ring-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white">
                      <Camera className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold">Sony WH-1000XM5</p>
                      <p className="text-[11px] text-slate-500">Amazon · Serial saved</p>
                    </div>
                  </div>
                  <span className="mt-3 inline-flex rounded-full bg-sky-400 px-3 py-1 text-[11px] font-medium text-white">Receipt attached</span>
                </div>
                <motion.div
                  animate={reduce ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-2xl bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 text-white shadow-xl"
                >
                  <p className="text-[15px] font-semibold">Warranty: 2 years</p>
                  <p className="mt-0.5 text-[11px] text-white/60">Return period: 30 days</p>
                  <div className="mt-6 flex items-end justify-between">
                    <p className="text-[22px] font-medium">$348.00</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-[11px] font-semibold text-black">
                      <Plus className="h-3 w-3" /> Add to Assets
                    </span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </StaggerChild>

          {/* 3 */}
          <StaggerChild className="flex flex-col gap-5" index={2}>
            <motion.div whileHover={{ y: -6 }} className="tx-dots relative flex h-[210px] items-center overflow-hidden rounded-[36px] sm:h-[360px] border border-slate-100 bg-gradient-to-b from-white to-[#eef5ff]">
              <div className="ml-4 w-[330px] max-w-[calc(100%-1rem)] space-y-3 sm:ml-6 sm:max-w-none">
                {[
                  { i: BellRing, t: 'Return window closing', s: 'Sony WH-1000XM5 · 5 days left', c: 'bg-amber-100 text-amber-600' },
                  { i: ShieldCheck, t: 'Warranty ending soon', s: 'LG C3 OLED TV · 12 days left', c: 'bg-sky-100 text-sky-600' },
                  { i: FileText, t: 'Claim-ready proof', s: 'Invoice and serial saved', c: 'bg-emerald-100 text-emerald-600' },
                ].map((n, i) => (
                  <motion.div
                    key={n.t}
                    initial={reduce ? false : { opacity: 0, x: 120 }}
                    whileInView={{ opacity: 1, x: i === 1 ? -16 : 0 }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.9, delay: 0.25 + i * 0.15, ease: EASE }}
                    className="flex items-center gap-3 rounded-full bg-white py-3 pl-3 pr-5 shadow-[0_14px_26px_-16px_rgba(30,64,175,.55)] ring-1 ring-slate-100"
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${n.c}`}>
                      <n.i className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold">{n.t}</p>
                      <p className="truncate text-[12px] text-slate-500">{n.s}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <StepCopy n={3} title="Track value & get alerts" body="Record asset value over time and get notified when a deadline is within 30 days." />
          </StaggerChild>
        </Stagger>

        {/* <Reveal className="mt-8 sm:mt-14">
          <StoreButtons onStoreClick={onStoreClick} />
        </Reveal> */}
      </div>
    </section>
  );
}
