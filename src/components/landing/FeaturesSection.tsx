'use client';

import { motion, useReducedMotion } from 'motion/react';
import { BellRing, Check, ShieldCheck, TrendingUp } from 'lucide-react';
import { Float, Reveal, SectionTag, Stagger, StaggerChild, TwoTone } from './tx/TxKit';
import { AppShot, PhoneFrame } from './tx/Phones';

const EASE = [0.22, 1, 0.36, 1] as const;

function Notif({
  icon: Icon,
  title,
  body,
  rot,
  dark,
  delay,
}: {
  icon: typeof BellRing;
  title: string;
  body: string;
  rot: number;
  dark?: boolean;
  delay: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: 60, rotate: rot + 6 }}
      whileInView={{ opacity: 1, x: 0, rotate: rot }}
      viewport={{ once: false }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      className={`flex w-[260px] items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-[0_20px_36px_-18px_rgba(0,0,0,.7)] ${
        dark ? 'bg-black/70 text-white ring-1 ring-white/10 backdrop-blur' : 'bg-white text-slate-900'
      }`}
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${dark ? 'bg-amber-400/90 text-black' : 'bg-amber-100 text-amber-600'}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold">{title}</p>
        <p className={`text-[11px] leading-snug ${dark ? 'text-white/65' : 'text-slate-500'}`}>{body}</p>
      </div>
    </motion.div>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="relative scroll-mt-24 py-8 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionTag>Our Features</SectionTag>
            <h2 className="mt-5 max-w-[640px] text-[1.75rem] sm:text-5xl lg:text-[3.4rem]">
              <TwoTone dark="Everything You Need for" soft="a Smarter Vault." />
            </h2>
          </div>
          <p className="tx-muted max-w-[440px] text-[17px] leading-[1.6]">
            Ownora brings receipts, serial numbers, asset values and deadline
            alerts together, so every purchase stays protected and easy to prove.
          </p>
        </Reveal>

        <Stagger className="mt-7 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[215px_380px]">
          {/* tall blue */}
          <StaggerChild className="md:col-span-2 lg:col-span-1 lg:row-span-2" index={0}>
            <motion.div
              whileHover={{ y: -6 }}
              className="relative flex h-full min-h-0 flex-col sm:min-h-[400px] overflow-hidden rounded-[32px] lg:min-h-0 bg-[linear-gradient(180deg,#1c54b5_0%,#3b7fc0_42%,#4b92be_72%,#5c9cc0_100%)] p-7 max-sm:pb-0 text-white"
            >
              <div aria-hidden="true" className="absolute -left-10 -top-24 h-[420px] w-[520px] bg-[conic-gradient(from_150deg_at_20%_0%,transparent,rgba(255,255,255,.28)_8%,transparent_16%,rgba(255,255,255,.2)_24%,transparent_32%,rgba(255,255,255,.22)_40%,transparent_48%)] blur-[2px]" />
              <h3 className="relative text-[1.5rem] !text-white">Invoice &amp; Receipt Vault</h3>
              <p className="relative mt-3 max-w-[300px] text-[15px] leading-[1.55] text-white/85">
                Save online and in-store purchases with the invoice and warranty
                receipt attached.
              </p>
              <div className="relative mt-6 flex justify-center max-sm:h-[250px] max-sm:overflow-hidden sm:mt-auto sm:-mb-24">
                <div className="max-sm:origin-top max-sm:scale-[.62] sm:origin-bottom"><Float y={9} duration={5.5}><PhoneFrame scale={0.92}>
                  <AppShot src="/images/prucehase-details.jpeg" alt="Ownora purchase details" />
                </PhoneFrame></Float></div>
              </div>
            </motion.div>
          </StaggerChild>

          {/* wide dark */}
          <StaggerChild className="md:col-span-2" index={1}>
            <motion.div
              whileHover={{ y: -6 }}
              className="relative flex h-full min-h-[220px] lg:min-h-0 flex-col justify-center overflow-hidden rounded-[32px] bg-[linear-gradient(100deg,#161718_0%,#232426_55%,#4a4b4d_100%)] p-7 text-white"
            >
              <div aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:repeating-linear-gradient(104deg,rgba(255,255,255,.09)_0_1px,transparent_1px_9px)]" />
              <div className="relative max-w-[330px]">
                <h3 className="text-[1.6rem] !text-white">Return &amp; Warranty Alerts</h3>
                <p className="mt-3 text-[15px] leading-[1.55] text-white/75">
                  Get notified when a warranty or return deadline is within 30
                  days, so you never lose a claim.
                </p>
              </div>
              <Float y={8} duration={5} className="relative mt-6 flex flex-col gap-3 lg:absolute lg:right-6 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2">
                <Notif dark icon={BellRing} rot={-4} delay={0.15} title="Return window closing" body="Sony WH-1000XM5 · 5 days left" />
                <Notif icon={ShieldCheck} rot={3} delay={0.3} title="Warranty ending soon" body="LG C3 OLED TV · 12 days left" />
              </Float>
            </motion.div>
          </StaggerChild>

          {/* green */}
          <StaggerChild index={2}>
            <motion.div
              whileHover={{ y: -6 }}
              className="relative flex h-full min-h-[240px] lg:min-h-0 flex-col overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#1f3d14_0%,#162d0f_55%,#0e1a0a_100%)] p-6 text-white"
            >
              <h3 className="text-[1.4rem] !text-white">Purchase Details</h3>
              <p className="mt-2 text-[14px] leading-[1.5] text-white/80">
                Seller, SKU, serial number, tax and discount, saved with each purchase.
              </p>
              <div className="mt-5 rounded-2xl bg-white p-4 text-slate-900 shadow-xl">
                <div className="flex items-center justify-between">
                  <p className="text-[14px] font-semibold">Purchase</p>
                  <span className="text-[12px] font-medium text-blue-600">Save</span>
                </div>
                {[
                  ['Seller', 'Apple Store'],
                  ['Serial', 'C02XK1…'],
                  ['Tax', '5% VAT'],
                ].map(([k, v]) => (
                  <div key={k} className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[12px]">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </StaggerChild>

          {/* blue-green */}
          <StaggerChild index={3}>
            <motion.div
              whileHover={{ y: -6 }}
              className="relative flex h-full min-h-[240px] lg:min-h-0 flex-col overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#0b6d9e_0%,#289ad8_46%,#3f7d2f_80%,#2e4a1e_100%)] p-6 text-white"
            >
              <h3 className="text-[1.4rem] !text-white">Asset Value Tracking</h3>
              <p className="mt-2 text-[14px] leading-[1.5] text-white/85">
                Add big purchases to assets and record their value over time.
              </p>
              <div className="mt-5 rounded-2xl bg-white/90 p-3 shadow-xl backdrop-blur">
                <p className="rounded-lg bg-sky-100 px-3 py-1.5 text-[12px] font-medium text-sky-700">Value Overview</p>
                {[
                  ['MacBook Pro 14"', '$1,520'],
                  ['Sony WH-1000XM5', '$240'],
                ].map(([k, v]) => (
                  <div key={k} className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2 text-[12px] text-slate-800 ring-1 ring-slate-100">
                    <span className="flex items-center gap-2">
                      <Check className="h-4 w-4 rounded-full bg-emerald-500 p-0.5 text-white" />
                      {k}
                    </span>
                    <span className="font-semibold">{v}</span>
                  </div>
                ))}
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow">
                  <TrendingUp className="h-3.5 w-3.5 text-blue-600" /> Value history saved
                </p>
              </div>
            </motion.div>
          </StaggerChild>
        </Stagger>
      </div>
    </section>
  );
}
