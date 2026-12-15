'use client';

import type { ReactNode } from 'react';
import {
  ArrowRight,
  BellRing,
  Home,
  Layers,
  Smartphone,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Parallax, Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

type NavKey = 'home' | 'purchase' | 'assets' | 'warranty' | 'more';

const NAV: { key: NavKey; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'purchase', label: 'Purchase', icon: ShoppingBag },
  { key: 'assets', label: 'Assets', icon: Wallet },
  { key: 'warranty', label: 'Warranty', icon: ShieldCheck },
  { key: 'more', label: 'More', icon: Layers },
];

function Phone({
  caption,
  title,
  children,
  active,
}: {
  caption: string;
  title: string;
  children: ReactNode;
  active?: NavKey;
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="landing-phone w-[236px] h-[480px] overflow-hidden flex flex-col transition-transform duration-500 ease-out hover:-translate-y-3 hover:rotate-[-1.5deg]">
        <div className="flex-1 min-h-0 overflow-hidden pt-9 px-3.5 pb-2 bg-[#F6F9FF]">
          {children}
        </div>
        {active ? (
          <div className="grid grid-cols-5 border-t border-slate-100 bg-white px-1 py-1.5">
            {NAV.map((n) => (
              <div
                key={n.key}
                className={`flex flex-col items-center gap-0.5 text-[8.5px] font-semibold ${
                  n.key === active ? 'text-[#0162FD]' : 'text-slate-400'
                }`}
              >
                <n.icon className="h-3.5 w-3.5" />
                {n.label}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <p className="mt-5 text-sm font-bold text-slate-900">{title}</p>
      <p className="mt-1 max-w-[240px] text-center text-xs text-slate-500 leading-relaxed">
        {caption}
      </p>
    </div>
  );
}

const ROW =
  'rounded-xl bg-white border border-slate-100 px-2.5 py-2 flex items-center justify-between gap-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)]';

export function AppScreensSection() {
  return (
    <section id="app-screens" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mx-auto text-center">
          <p className="landing-eyebrow">
            <Smartphone className="h-3.5 w-3.5 text-sky-600" />
            Inside the App
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.14]">
            Purchases, assets and warranties in one clean app
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Five simple tabs: Home, Purchase, Assets, Warranty and More. Here is
            a preview of the screens you will use every day.
          </p>
        </Reveal>

        <StaggerGroup className="mt-12 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-12 justify-items-center">
          {/* Onboarding */}
          <StaggerItem>
            <Parallax distance={16}>
            <Phone
              title="Welcome & Onboarding"
              caption="Quick intro, then sign in with Google or email."
            >
              <div className="h-full flex flex-col items-center text-center">
                <div className="mt-6 h-36 w-36 rounded-full bg-gradient-to-br from-sky-100 via-blue-100 to-emerald-100 flex items-center justify-center">
                  <span className="h-20 w-20 rounded-3xl bg-white shadow-lg flex items-center justify-center text-[#0162FD]">
                    <ShoppingBag className="h-9 w-9" />
                  </span>
                </div>
                <h4 className="mt-6 text-base font-extrabold text-slate-900">
                  Track your <span className="text-[#0162FD]">Purchases</span>
                </h4>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500 px-1">
                  Save every receipt and invoice with the details that matter.
                </p>
                <div className="mt-4 flex gap-1">
                  <span className="h-1.5 w-5 rounded-full bg-[#0162FD]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                </div>
                <div className="mt-auto mb-2 w-full flex items-center justify-between text-[10px] font-semibold text-slate-500">
                  <span>Skip</span>
                  <span className="h-8 w-8 rounded-full bg-[#0162FD] text-white flex items-center justify-center">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Phone>
            </Parallax>
          </StaggerItem>

          {/* Home */}
          <StaggerItem>
            <Parallax distance={34}>
            <Phone
              active="home"
              title="Home"
              caption="Your total value, upcoming reminders and recent purchases at a glance."
            >
              <p className="text-[10px] text-slate-500">Good morning</p>
              <p className="text-[13px] font-extrabold text-slate-900">Welcome back</p>
              <div className="mt-2.5 rounded-2xl ownora-gradient p-3 text-white">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-white/85">
                  Total Asset Value
                </p>
                <p className="mt-0.5 text-lg font-extrabold">Sample preview</p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[9px] font-semibold">
                  <span className="rounded-lg bg-white/20 px-2 py-1">Purchases</span>
                  <span className="rounded-lg bg-white/20 px-2 py-1">Assets</span>
                </div>
              </div>
              <p className="mt-3 mb-1.5 text-[10px] font-bold text-slate-900">
                Upcoming Reminders
              </p>
              <div className="space-y-1.5">
                {['Return window', 'Warranty ends'].map((t, i) => (
                  <div key={t} className={ROW}>
                    <span className="flex items-center gap-2 text-[10px] font-semibold text-slate-800">
                      <BellRing className={`h-3.5 w-3.5 ${i ? 'text-rose-500' : 'text-amber-500'}`} />
                      {t}
                    </span>
                    <span className="text-[9px] text-slate-400">soon</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 mb-1.5 text-[10px] font-bold text-slate-900">
                Recent Purchases
              </p>
              <div className={ROW}>
                <span className="text-[10px] font-semibold text-slate-800">Latest receipt</span>
                <span className="text-[9px] text-sky-600 font-semibold">View</span>
              </div>
            </Phone>
            </Parallax>
          </StaggerItem>

          {/* Assets */}
          <StaggerItem>
            <Parallax distance={16}>
            <Phone
              active="assets"
              title="Assets"
              caption="Promote big purchases into assets and follow their resale value."
            >
              <p className="text-[13px] font-extrabold text-slate-900">Asset List</p>
              <div className="mt-2 rounded-2xl ownora-gradient p-3 text-white">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-white/85">
                  Current Value
                </p>
                <p className="mt-0.5 text-lg font-extrabold">Sample preview</p>
              </div>
              <div className="mt-3 space-y-1.5">
                {[70, 55, 82, 64, 48].map((w, i) => (
                  <div key={i} className={`${ROW} flex-col !items-stretch gap-1.5`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-slate-800">
                        Asset {i + 1}
                      </span>
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full ownora-gradient" style={{ width: `${w}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Phone>
            </Parallax>
          </StaggerItem>

          {/* Warranty */}
          <StaggerItem>
            <Parallax distance={34}>
            <Phone
              active="warranty"
              title="Warranty"
              caption="Filter by status and see exactly how long each item is covered."
            >
              <p className="text-[13px] font-extrabold text-slate-900">Warranty</p>
              <div className="mt-2 flex gap-1 text-[9px] font-semibold">
                {['All', 'Active', 'Expiring', 'Expired'].map((c, i) => (
                  <span
                    key={c}
                    className={`rounded-full px-2 py-1 ${
                      i === 0 ? 'bg-[#0162FD] text-white' : 'bg-white border border-slate-200 text-slate-500'
                    }`}
                  >
                    {c}
                  </span>
                ))}
              </div>
              <div className="mt-3 space-y-1.5">
                {[
                  { n: 'Item one', b: 'Active', t: 'bg-emerald-50 text-emerald-700' },
                  { n: 'Item two', b: 'Expiring soon', t: 'bg-amber-50 text-amber-700' },
                  { n: 'Item three', b: 'Expired', t: 'bg-rose-50 text-rose-700' },
                  { n: 'Item four', b: 'Active', t: 'bg-emerald-50 text-emerald-700' },
                  { n: 'Item five', b: 'Active', t: 'bg-emerald-50 text-emerald-700' },
                  { n: 'Item six', b: 'Expiring soon', t: 'bg-amber-50 text-amber-700' },
                ].map((r) => (
                  <div key={r.n} className={ROW}>
                    <span className="text-[10px] font-semibold text-slate-800">{r.n}</span>
                    <span className={`rounded-md px-1.5 py-0.5 text-[8.5px] font-bold ${r.t}`}>
                      {r.b}
                    </span>
                  </div>
                ))}
              </div>
            </Phone>
            </Parallax>
          </StaggerItem>
        </StaggerGroup>

        <p className="mt-10 text-center text-xs text-slate-400">
          Screens are a simplified preview of the app.
        </p>
      </div>
    </section>
  );
}
