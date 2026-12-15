'use client';

import {
  BellRing,
  Briefcase,
  Info,
  Check,
  Home,
  Laptop,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { GsapTiltCard, Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

const PILLARS = [
  {
    step: '01',
    icon: ReceiptText,
    tone: 'bg-sky-500/15 text-sky-600 border-sky-500/25',
    title: 'Save every purchase',
    desc: 'Add a purchase in seconds and attach the invoice PDF or a receipt photo, with merchant, price, serial number and tax.',
  },
  {
    step: '02',
    icon: TrendingUp,
    tone: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/25',
    title: 'Track what it is worth',
    desc: 'Promote big-ticket items into assets and record their current value over time and see how it changes.',
  },
  {
    step: '03',
    icon: BellRing,
    tone: 'bg-amber-500/15 text-amber-700 border-amber-500/25',
    title: 'Never miss a deadline',
    desc: 'Get reminders before a store return window closes or a warranty expires, so you act while it still counts.',
  },
  {
    step: '04',
    icon: ShieldCheck,
    tone: 'bg-violet-500/15 text-violet-700 border-violet-500/25',
    title: 'Claim with proof',
    desc: 'Show the invoice, purchase date and serial number at the service counter in a few taps, no paper needed.',
  },
];

const AUDIENCE = [
  { icon: ShoppingBag, title: 'Everyday shoppers', desc: 'Keep online orders and in-store slips in one place.' },
  { icon: Laptop, title: 'Gadget owners', desc: 'Phones, laptops and appliances with long warranties.' },
  { icon: Home, title: 'Families & households', desc: 'One organised record of everything in the home.' },
  { icon: Briefcase, title: 'Freelancers & small teams', desc: 'Proof of purchase and tax details ready when needed.' },
];

const HIGHLIGHTS = [
  'Receipts, invoices and warranty cards in one vault',
  'Return and warranty reminders sent automatically',
  'Asset value history for every tracked item',
  'Tax and discount saved with every purchase',
];

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal className="lg:col-span-5 min-w-0 space-y-5">
            <p className="landing-eyebrow">
              <Info className="h-3.5 w-3.5 text-sky-600" />
              What is Ownora
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.14]">
              One place for everything you buy, own and may need to claim.
            </h2>
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
              Receipts fade, order emails get buried and warranty cards go
              missing, usually right when you need them. Ownora keeps the proof
              of every purchase together, tells you what it is worth today and
              reminds you before a return window or warranty runs out.
            </p>
            <ul className="space-y-2.5 pt-1">
              {HIGHLIGHTS.map((text) => (
                <li key={text} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <Check className="h-3 w-3 text-emerald-700 stroke-[3]" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <StaggerGroup className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {PILLARS.map((p) => (
              <StaggerItem key={p.step}>
                <GsapTiltCard className="group h-full p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={`h-11 w-11 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${p.tone}`}
                    >
                      <p.icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-black tracking-tight text-slate-200 tabular-nums">
                      {p.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[17px] font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.desc}</p>
                </GsapTiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <Reveal className="mt-12 sm:mt-14">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-4">
            Built for
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {AUDIENCE.map((a) => (
              <div
                key={a.title}
                className="rounded-2xl border border-slate-200/80 bg-white px-4 py-4 flex items-start gap-3"
              >
                <span className="h-9 w-9 shrink-0 rounded-lg bg-slate-50 border border-slate-200/80 text-sky-700 flex items-center justify-center">
                  <a.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
