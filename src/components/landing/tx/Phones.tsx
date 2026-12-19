'use client';

import type { ReactNode } from 'react';
import {
  Armchair,
  Bell,
  CarFront,
  ChevronLeft,
  Grid2x2,
  Home,
  Gift,
  Laptop,
  Mic,
  MoreHorizontal,
  Receipt,
  Search,
  Shirt,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';

const W = 290;
const H = 596;

/** Realistic phone: metal frame, black bezel, dynamic island, status bar, home bar. */
export function PhoneFrame({
  children,
  scale = 1,
  tone = 'black',
  className = '',
  style,
}: {
  children: ReactNode;
  scale?: number;
  tone?: 'black' | 'silver' | 'glass';
  className?: string;
  style?: React.CSSProperties;
}) {
  const metal =
    tone === 'silver'
      ? 'bg-gradient-to-b from-[#f3f4f7] via-[#c9ced6] to-[#eceef2]'
      : 'bg-gradient-to-b from-[#3a3b40] via-[#17181b] to-[#2b2c30]';
  if (tone === 'glass') {
    return (
      <div className={className} style={{ width: W * scale, height: H * scale, ...style }}>
        <div
          style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
          className="relative rounded-[44px] bg-white/70 p-[5px] shadow-[0_34px_60px_-32px_rgba(70,120,190,0.55),0_0_0_1px_rgba(255,255,255,0.9)]"
        >
          <div className="relative h-full w-full overflow-hidden rounded-[39px] bg-white">
            <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-7 pt-[13px] text-[12px] font-semibold text-slate-900">
              <span>9:54</span>
              <span className="text-[10px]">●●● ▮</span>
            </div>
            {children}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={className} style={{ width: W * scale, height: H * scale, ...style }}>
      <div
        style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        className={`relative rounded-[46px] p-[2px] shadow-[0_40px_70px_-30px_rgba(30,58,138,0.55),0_14px_30px_-16px_rgba(15,23,42,0.5)] ${metal}`}
      >
        {/* hardware buttons */}
        <span className="absolute -left-[3px] top-[92px] h-8 w-[3px] rounded-l bg-[#b9bec7]" />
        <span className="absolute -left-[3px] top-[146px] h-14 w-[3px] rounded-l bg-[#b9bec7]" />
        <span className="absolute -left-[3px] top-[212px] h-14 w-[3px] rounded-l bg-[#b9bec7]" />
        <span className="absolute -right-[3px] top-[160px] h-20 w-[3px] rounded-r bg-[#b9bec7]" />
        <div className="relative h-full w-full rounded-[44px] bg-[#050506] p-[5px]">
          <div className="relative h-full w-full overflow-hidden rounded-[39px] bg-white">
            {/* status bar */}
            <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-7 pt-[13px] text-[12px] font-semibold text-slate-900">
              <span>9:54</span>
              <span className="flex items-center gap-1.5">
                <svg width="16" height="10" viewBox="0 0 16 10" fill="currentColor" aria-hidden="true"><rect x="0" y="6" width="3" height="4" rx="1"/><rect x="4.3" y="4" width="3" height="6" rx="1"/><rect x="8.6" y="2" width="3" height="8" rx="1"/><rect x="13" y="0" width="3" height="10" rx="1"/></svg>
                <svg width="22" height="11" viewBox="0 0 22 11" fill="none" aria-hidden="true"><rect x=".5" y=".5" width="18" height="10" rx="3" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="14" height="7" rx="1.8" fill="currentColor"/><rect x="19.5" y="3.5" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".5"/></svg>
              </span>
            </div>
            <span className="absolute left-1/2 top-[10px] z-40 h-[24px] w-[80px] -translate-x-1/2 rounded-full bg-black" />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── screens ───────────── */

const SKY =
  'bg-[radial-gradient(110%_52%_at_50%_16%,#fff0b3_0%,#d4e8ff_52%,#ffffff_100%)]';

function Tile({
  label,
  icon: Icon,
  tone,
}: {
  label: string;
  icon: typeof Receipt;
  tone: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1.5 rounded-2xl bg-white/80 px-1 py-2.5 shadow-[0_6px_14px_-10px_rgba(15,23,42,.4)] ring-1 ring-slate-100">
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-[14px] text-white shadow-[0_8px_14px_-6px_rgba(0,0,0,.35),inset_0_-3px_0_rgba(0,0,0,.14)] ${tone}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-center text-[9.5px] font-medium leading-tight text-slate-600">
        {label}
      </span>
    </div>
  );
}

function FloatingNav() {
  return (
    <div className="absolute bottom-[26px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 p-1.5 shadow-[0_10px_24px_-10px_rgba(15,23,42,.5)] ring-1 ring-slate-100 backdrop-blur">
      <span className="flex h-9 w-12 items-center justify-center rounded-full bg-black text-white">
        <Home className="h-4 w-4" />
      </span>
      <span className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700">
        <Grid2x2 className="h-4 w-4" />
      </span>
    </div>
  );
}

export function HomeScreen() {
  return (
    <div className={`absolute inset-0 ${SKY}`}>
      <div className="px-5 pt-[78px] text-center">
        <p className="text-[19px] font-light tracking-tight text-slate-800">Ready to protect</p>
        <p className="text-[27px] font-semibold leading-none tracking-tight text-slate-950">
          Every Purchase!
        </p>
      </div>
      <div className="mx-4 mt-6 flex items-center gap-2">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-full bg-white px-3.5 text-[11px] text-slate-400 shadow-[0_6px_14px_-10px_rgba(15,23,42,.5)] ring-1 ring-slate-100">
          <Search className="h-3.5 w-3.5" />
          Find receipts, assets…
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 ring-1 ring-slate-100">
          <Mic className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="mx-5 mt-5 text-[13px] font-semibold text-slate-950">Today&apos;s Insights</p>
      <div className="mx-4 mt-2.5 flex gap-2">
        <Tile label="Saved Receipts" icon={Receipt} tone="bg-gradient-to-br from-sky-400 to-blue-600" />
        <Tile label="Asset Value" icon={TrendingUp} tone="bg-gradient-to-br from-emerald-400 to-teal-600" />
        <Tile label="Expiring Soon" icon={Bell} tone="bg-gradient-to-br from-amber-300 to-orange-500" />
      </div>
      <p className="mx-5 mt-5 text-[13px] font-semibold text-slate-950">Upcoming Reminders</p>
      <div className="mx-4 mt-2.5 flex gap-2.5 overflow-hidden">
        <div className="h-[118px] w-[150px] shrink-0 rounded-2xl bg-gradient-to-br from-sky-300 via-sky-200 to-blue-100 p-3">
          <p className="text-[10px] font-medium text-sky-900/70">Return window</p>
          <p className="mt-0.5 text-[13px] font-semibold text-slate-900">Sony WH-1000XM5</p>
          <p className="mt-6 text-[11px] font-semibold text-sky-900">5 days left</p>
        </div>
        <div className="h-[118px] w-[150px] shrink-0 rounded-2xl bg-gradient-to-br from-amber-300 via-orange-200 to-amber-100 p-3">
          <p className="text-[10px] font-medium text-amber-900/70">Warranty ends</p>
          <p className="mt-0.5 text-[13px] font-semibold text-slate-900">LG C3 OLED TV</p>
          <p className="mt-6 text-[11px] font-semibold text-amber-900">12 days left</p>
        </div>
      </div>
      <FloatingNav />
    </div>
  );
}

function Header({ title }: { title: string }) {
  return (
    <div className={`px-4 pb-4 pt-[58px] ${SKY}`}>
      <div className="flex items-center justify-between">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 ring-1 ring-slate-100">
          <ChevronLeft className="h-4 w-4 text-slate-700" />
        </span>
        <span className="text-[14px] font-semibold text-slate-900">{title}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 ring-1 ring-slate-100">
          <MoreHorizontal className="h-4 w-4 text-slate-700" />
        </span>
      </div>
    </div>
  );
}

export function AddPurchaseScreen() {
  return (
    <div className="absolute inset-0 bg-[#eef6ff]">
      <Header title="Add Purchase" />
      <div className="mx-3.5 rounded-2xl bg-white p-3.5 shadow-[0_10px_24px_-16px_rgba(30,64,175,.5)] ring-1 ring-slate-100">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold text-slate-900">Date &amp; Amount</p>
          <span className="text-[10px] font-medium text-blue-600">Save</span>
        </div>
        <div className="mt-2.5 flex justify-between text-[9px] text-slate-400">
          {['T', 'W', 'T', 'F', 'S', 'S', 'M'].map((d, i) => (
            <span key={i} className="w-6 text-center">{d}</span>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between">
          {[14, 15, 16, 17, 18, 19, 20].map((d, i) => (
            <span
              key={d}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-medium ${
                i === 0 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {d}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[9.5px] text-slate-500">Amount</p>
        <div className="mt-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[12px] font-medium text-slate-900">
          $1,299.00
        </div>
        <div className="mt-3.5 h-1 rounded-full bg-slate-200">
          <div className="relative h-full w-[58%] rounded-full bg-blue-500">
            <span className="absolute -right-1.5 -top-1 h-3 w-3 rounded-full bg-blue-500 ring-4 ring-blue-100" />
          </div>
        </div>
      </div>
      <div className="mx-3.5 mt-3 rounded-2xl bg-white p-3.5 shadow-[0_10px_24px_-16px_rgba(30,64,175,.5)] ring-1 ring-slate-100">
        <p className="text-[12px] font-semibold text-slate-900">Category</p>
        <div className="mt-3 flex justify-between">
          {[
            { l: 'Gadgets', i: Laptop, t: 'from-sky-400 to-blue-600' },
            { l: 'Home', i: Armchair, t: 'from-amber-300 to-orange-500' },
            { l: 'Vehicle', i: CarFront, t: 'from-emerald-400 to-teal-600' },
            { l: 'Fashion', i: Shirt, t: 'from-fuchsia-400 to-violet-600' },
          ].map((c) => (
            <div key={c.l} className="flex flex-col items-center gap-1">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white ${c.t}`}>
                <c.i className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[8.5px] text-slate-500">{c.l}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-3.5 bottom-[24px] rounded-full bg-blue-500/90 py-2.5 text-center text-[12px] font-medium text-white">
        Save Purchase
      </div>
    </div>
  );
}

export function WarrantyScreen() {
  const rows = [
    { n: 'MacBook Pro 14"', s: 'Apple Store', b: 'Active', t: 'bg-emerald-50 text-emerald-700' },
    { n: 'Sony WH-1000XM5', s: 'Amazon', b: 'Expiring', t: 'bg-amber-50 text-amber-700' },
    { n: 'LG C3 55" OLED', s: 'Best Buy', b: 'Active', t: 'bg-emerald-50 text-emerald-700' },
    { n: 'Dyson V15', s: 'Dyson', b: 'Expired', t: 'bg-rose-50 text-rose-700' },
  ];
  return (
    <div className="absolute inset-0 bg-[#f4f8ff]">
      <Header title="Warranty" />
      <div className="mx-3.5 flex gap-1.5 text-[10px] font-medium">
        {['All', 'Active', 'Expiring', 'Expired'].map((c, i) => (
          <span key={c} className={`rounded-full px-2.5 py-1 ${i === 0 ? 'bg-black text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200'}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="mx-3.5 mt-3 space-y-2">
        {rows.map((r) => (
          <div key={r.n} className="flex items-center justify-between rounded-2xl bg-white px-3 py-2.5 shadow-[0_8px_18px_-14px_rgba(15,23,42,.5)] ring-1 ring-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-slate-900">{r.n}</p>
                <p className="text-[9px] text-slate-500">{r.s}</p>
              </div>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${r.t}`}>{r.b}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AssetsScreen() {
  const rows = [
    { n: 'MacBook Pro 14"', v: '$1,520', c: '-24%', w: 76 },
    { n: 'Sony WH-1000XM5', v: '$240', c: '-31%', w: 69 },
    { n: 'LG C3 55" OLED', v: '$890', c: '-31%', w: 69 },
  ];
  return (
    <div className="absolute inset-0 bg-[#f4f8ff]">
      <Header title="Asset List" />
      <div className="mx-3.5 rounded-2xl bg-gradient-to-br from-blue-600 via-sky-500 to-emerald-400 p-3.5 text-white">
        <p className="text-[9.5px] font-medium uppercase tracking-wider text-white/80">Current Value</p>
        <p className="mt-0.5 text-[24px] font-semibold tracking-tight">$2,650</p>
        <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-medium">
          <TrendingUp className="h-3 w-3" /> 76% retained
        </p>
      </div>
      <div className="mx-3.5 mt-3 space-y-2">
        {rows.map((r) => (
          <div key={r.n} className="rounded-2xl bg-white px-3 py-2.5 shadow-[0_8px_18px_-14px_rgba(15,23,42,.5)] ring-1 ring-slate-100">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-slate-900">{r.n}</p>
              <p className="text-[11px] font-semibold text-slate-900">{r.v}</p>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400" style={{ width: `${r.w}%` }} />
              </div>
              <span className="text-[9px] text-slate-500">{r.c}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mx-3.5 mt-3 flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-100">
        <Wallet className="h-4 w-4 text-blue-600" />
        <p className="text-[10px] text-slate-600">Value history recorded for every asset</p>
      </div>
    </div>
  );
}

export function ReferralScreen() {
  const steps = [
    { t: 'Share your code', d: 'Send it to a friend' },
    { t: 'Friend joins', d: 'They sign up with it' },
    { t: 'Earn Pro days', d: 'Bonus days added' },
  ];
  return (
    <div className="absolute inset-0 bg-[#fffaf3]">
      <Header title="Referral" />
      <div className="mx-3.5 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 p-3.5 text-white">
        <Gift className="h-5 w-5" />
        <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-white/85">Your referral code</p>
        <p className="mt-0.5 text-[22px] font-semibold tracking-[0.18em]">OWN-7K2P</p>
        <p className="mt-1.5 inline-flex rounded-full bg-white/25 px-2 py-0.5 text-[9.5px] font-medium">Earn bonus Pro days</p>
      </div>
      <div className="mx-3.5 mt-3 space-y-2">
        {steps.map((r, i) => (
          <div key={r.t} className="flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2.5 shadow-[0_8px_18px_-14px_rgba(15,23,42,.5)] ring-1 ring-slate-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-[11px] font-semibold text-amber-700">{i + 1}</span>
            <div>
              <p className="text-[11px] font-semibold text-slate-900">{r.t}</p>
              <p className="text-[9.5px] text-slate-500">{r.d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * A real screenshot of the Ownora app, shown inside a PhoneFrame.
 * The Android status bar and navigation bar of the capture are cropped away so
 * the frame's own island / status bar sit on top of clean app content.
 */
export function AppShot({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="absolute inset-0 bg-white">
      <div className="absolute inset-x-0 bottom-[8px] top-[34px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={702}
          height={1600}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="absolute left-0 w-full max-w-none select-none"
          style={{ top: `${(-62 / 1460) * 100}%`, height: `${(1600 / 1460) * 100}%` }}
        />
      </div>
    </div>
  );
}
