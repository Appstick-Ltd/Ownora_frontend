'use client';

import type { ReactNode } from 'react';
import {
  Bell,
  Check,
  ChevronRight,
  Crown,
  FileText,
  Home,
  Laptop,
  Lock,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tv,
  User,
  Wallet,
  Headphones,
  Gift,
  type LucideIcon,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Phone frame                                                         */
/* ------------------------------------------------------------------ */

export function PhoneFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative w-[232px] sm:w-[256px] aspect-[9/19] shrink-0 rounded-[2.4rem] bg-slate-900 p-[7px] shadow-[0_44px_80px_-32px_rgba(30,64,175,0.6)] ring-1 ring-slate-900/10 ${className}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-[#F7FAFF]">
        <div className="absolute left-1/2 top-1.5 z-20 h-[15px] w-[70px] -translate-x-1/2 rounded-full bg-slate-900" />
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-1.5 text-[8px] font-bold text-slate-800">
          <span>9:41</span>
          <span className="flex items-center gap-0.5">
            <span className="h-1.5 w-2.5 rounded-[2px] bg-slate-800" />
            <span className="h-1.5 w-1.5 rounded-full bg-slate-800" />
          </span>
        </div>
        <div className="h-full w-full pt-7">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Tile({
  icon: Icon,
  tone,
}: {
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <span
      className={`h-7 w-7 shrink-0 rounded-lg flex items-center justify-center ${tone}`}
    >
      <Icon className="h-3.5 w-3.5" />
    </span>
  );
}

function TopBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-3.5 pb-2">
      <p className="text-[12px] font-extrabold text-slate-900">{title}</p>
      {right}
    </div>
  );
}

function BottomNav({ active }: { active: number }) {
  const items = [Home, ShoppingBag, Package, ShieldCheck, Menu];
  return (
    <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-slate-100 bg-white/95 px-2 py-2 backdrop-blur">
      {items.map((Icon, i) => (
        <span
          key={i}
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
            i === active ? 'bg-blue-600 text-white' : 'text-slate-400'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
      ))}
    </div>
  );
}

const CARD = 'rounded-xl bg-white border border-slate-200/80 shadow-sm';

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */

export function OnboardingScreen({
  icon: Icon,
  tone,
  title,
  accent,
  desc,
  step,
}: {
  icon: LucideIcon;
  tone: string;
  title: string;
  accent: string;
  desc: string;
  step: number;
}) {
  return (
    <div className="relative flex h-full flex-col items-center px-4 text-center">
      <div className="relative mt-5 flex h-[46%] w-full items-center justify-center">
        <div className="absolute h-36 w-36 rounded-full bg-gradient-to-br from-sky-100 to-blue-100" />
        <div className={`relative flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl ${tone}`}>
          <Icon className="h-9 w-9" />
        </div>
        <span className="app-orbit absolute left-3 top-6 flex h-8 w-8 items-center justify-center rounded-xl bg-white text-blue-600 shadow-md">
          <FileText className="h-4 w-4" />
        </span>
        <span className="app-orbit absolute right-4 top-10 flex h-7 w-7 items-center justify-center rounded-lg bg-white text-emerald-500 shadow-md [animation-delay:-1.2s]">
          <Check className="h-3.5 w-3.5" />
        </span>
        <span className="app-orbit absolute bottom-3 right-8 flex h-8 w-8 items-center justify-center rounded-xl bg-white text-amber-500 shadow-md [animation-delay:-2.2s]">
          <Bell className="h-4 w-4" />
        </span>
      </div>
      <h3 className="text-[17px] font-extrabold leading-tight text-slate-900">
        {title} <span className="text-blue-600">{accent}</span>
      </h3>
      <p className="mt-1.5 text-[9.5px] leading-relaxed text-slate-500">{desc}</p>
      <div className="mt-4 flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-1 rounded-full transition-all ${
              i === step ? 'w-5 bg-blue-600' : 'w-1.5 bg-slate-200'
            }`}
          />
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[10px] font-bold">
        <span className="text-slate-400">Skip</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

export function HomeScreen() {
  const quick: [LucideIcon, string, string][] = [
    [ShoppingBag, 'Purchase', 'bg-blue-50 text-blue-600'],
    [Package, 'Assets', 'bg-emerald-50 text-emerald-600'],
    [ShieldCheck, 'Warranty', 'bg-amber-50 text-amber-600'],
    [Gift, 'Referral', 'bg-violet-50 text-violet-600'],
  ];
  return (
    <div className="relative h-full px-3">
      <div className="flex items-center gap-2 pb-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
          A
        </span>
        <div className="flex-1">
          <p className="text-[8px] text-slate-400">Good morning 👋</p>
          <p className="text-[10.5px] font-extrabold text-slate-900">Asif Iqbal</p>
        </div>
        <Bell className="h-3.5 w-3.5 text-slate-500" />
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 p-3 text-white shadow-lg shadow-blue-600/30">
        <p className="text-[8px] font-semibold uppercase tracking-wider text-white/80">
          Total asset value
        </p>
        <p className="app-count mt-0.5 text-[20px] font-extrabold tabular-nums">$30,400</p>
        <p className="text-[8px] text-white/80">▲ 4.2% this month</p>
      </div>

      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {quick.map(([Icon, label, tone]) => (
          <div key={label} className="app-row flex flex-col items-center gap-1">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-[7.5px] font-semibold text-slate-600">{label}</span>
          </div>
        ))}
      </div>

      <p className="mb-1 mt-3 text-[9.5px] font-extrabold text-slate-900">
        Upcoming reminders
      </p>
      {[
        ['MacBook Pro 14"', 'Warranty ends in 12 days', 'bg-amber-50 text-amber-600', ShieldCheck],
        ['Sony Headphones', 'Return deadline in 3 days', 'bg-rose-50 text-rose-600', Bell],
      ].map(([name, meta, tone, Icon]) => (
        <div key={name as string} className={`app-row mb-1.5 flex items-center gap-2 p-2 ${CARD}`}>
          <Tile icon={Icon as LucideIcon} tone={tone as string} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[9.5px] font-bold text-slate-900">{name as string}</p>
            <p className="truncate text-[8px] text-slate-500">{meta as string}</p>
          </div>
        </div>
      ))}
      <BottomNav active={0} />
    </div>
  );
}

export function PurchasesScreen() {
  const rows: [string, string, string, LucideIcon, string][] = [
    ['MacBook Pro 14"', 'Apple Store • Online', '$2,399', Laptop, 'bg-blue-50 text-blue-600'],
    ['Sony WH-1000XM5', 'Daraz • Online', '$349', Headphones, 'bg-violet-50 text-violet-600'],
    ['Samsung OLED TV', 'Star Tech • In store', '$1,299', Tv, 'bg-emerald-50 text-emerald-600'],
    ['iPhone 15 Pro', 'Apple Store • Online', '$999', Smartphone, 'bg-amber-50 text-amber-600'],
  ];
  return (
    <div className="relative h-full">
      <TopBar
        title="Purchase List"
        right={
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Plus className="h-3.5 w-3.5" />
          </span>
        }
      />
      <div className="px-3">
        <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[9px] text-slate-400">
          <Search className="h-3 w-3" /> Search purchases
        </div>
        <div className="mb-2 flex items-center justify-between rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 p-2.5 text-white">
          <div>
            <p className="text-[8px] uppercase tracking-wider text-white/80">Total spent</p>
            <p className="text-[16px] font-extrabold">$15,000</p>
          </div>
          <span className="rounded-lg bg-white/20 px-2 py-1 text-[8.5px] font-bold">4 receipts</span>
        </div>
        {rows.map(([name, meta, price, Icon, tone]) => (
          <div key={name} className={`app-row mb-1.5 flex items-center gap-2 p-2 ${CARD}`}>
            <Tile icon={Icon} tone={tone} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[9.5px] font-bold text-slate-900">{name}</p>
              <p className="truncate text-[8px] text-slate-500">{meta}</p>
            </div>
            <p className="text-[9.5px] font-extrabold text-slate-900">{price}</p>
          </div>
        ))}
      </div>
      <BottomNav active={1} />
    </div>
  );
}

export function AssetsScreen() {
  const rows: [string, number, string][] = [
    ['MacBook Pro 14"', 82, 'bg-blue-500'],
    ['Samsung OLED TV', 68, 'bg-emerald-500'],
    ['Sony WH-1000XM5', 54, 'bg-violet-500'],
    ['iPhone 15 Pro', 76, 'bg-amber-500'],
  ];
  return (
    <div className="relative h-full">
      <TopBar title="Asset List" />
      <div className="px-3">
        <div className="mb-2 rounded-xl bg-white p-2.5 border border-slate-200/80 shadow-sm">
          <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
            Current valuation
          </p>
          <p className="app-count text-[19px] font-extrabold text-slate-900 tabular-nums">$30,400</p>
          <div className="mt-1.5 flex h-8 items-end gap-1">
            {[40, 55, 48, 70, 62, 85, 78, 92].map((h, i) => (
              <span
                key={i}
                className="app-bar-v flex-1 rounded-sm bg-gradient-to-t from-blue-600 to-sky-400"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
        {rows.map(([name, pct, color]) => (
          <div key={name} className={`app-row mb-1.5 p-2 ${CARD}`}>
            <div className="mb-1 flex items-center justify-between">
              <p className="truncate text-[9.5px] font-bold text-slate-900">{name}</p>
              <span className="text-[8.5px] font-bold text-emerald-600">{pct}% value</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className={`app-bar h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}
      </div>
      <BottomNav active={2} />
    </div>
  );
}

export function WarrantyScreen() {
  const rows: [string, string, string, string][] = [
    ['MacBook Pro 14"', 'Active • 14 months left', 'bg-emerald-50 text-emerald-700', 'Active'],
    ['Sony WH-1000XM5', 'Ends in 12 days', 'bg-amber-50 text-amber-700', 'Soon'],
    ['Samsung OLED TV', 'Active • 8 months left', 'bg-emerald-50 text-emerald-700', 'Active'],
    ['Old Router', 'Ended 3 days ago', 'bg-rose-50 text-rose-700', 'Expired'],
  ];
  return (
    <div className="relative h-full">
      <TopBar title="Warranty" />
      <div className="px-3">
        <div className="mb-2 flex gap-1">
          {['All', 'Active', 'Soon', 'Expired'].map((t, i) => (
            <span
              key={t}
              className={`rounded-full px-2 py-0.5 text-[8px] font-bold ${
                i === 0 ? 'bg-blue-600 text-white' : 'bg-white text-slate-500 border border-slate-200'
              }`}
            >
              {t}
            </span>
          ))}
        </div>
        {rows.map(([name, meta, tone, label]) => (
          <div key={name} className={`app-row mb-1.5 flex items-center gap-2 p-2 ${CARD}`}>
            <Tile icon={ShieldCheck} tone={tone} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[9.5px] font-bold text-slate-900">{name}</p>
              <p className="truncate text-[8px] text-slate-500">{meta}</p>
            </div>
            <span className={`rounded-full px-1.5 py-0.5 text-[7.5px] font-bold ${tone}`}>{label}</span>
          </div>
        ))}
        <div className="app-row mt-2 flex items-center gap-2 rounded-xl bg-amber-50 p-2 text-amber-800">
          <Bell className="h-3.5 w-3.5 shrink-0" />
          <p className="text-[8.5px] font-semibold leading-snug">
            Reminder: Sony WH-1000XM5 warranty ends soon.
          </p>
        </div>
      </div>
      <BottomNav active={3} />
    </div>
  );
}

export function SettingsScreen() {
  const rows: [LucideIcon, string, string][] = [
    [User, 'Personal information', 'bg-blue-50 text-blue-600'],
    [Bell, 'Notifications', 'bg-amber-50 text-amber-600'],
    [Lock, 'Password & security', 'bg-violet-50 text-violet-600'],
    [Crown, 'Subscription & billing', 'bg-emerald-50 text-emerald-600'],
    [Gift, 'Refer & earn', 'bg-rose-50 text-rose-600'],
    [Settings, 'Settings', 'bg-slate-100 text-slate-600'],
  ];
  return (
    <div className="relative h-full">
      <TopBar title="More" />
      <div className="px-3">
        <div className={`mb-2 flex items-center gap-2 p-2.5 ${CARD}`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-sky-400 text-[12px] font-bold text-white">
            A
          </span>
          <div>
            <p className="text-[10px] font-extrabold text-slate-900">Asif Iqbal</p>
            <p className="text-[8px] text-slate-500">asif@ownora.app</p>
          </div>
        </div>
        {rows.map(([Icon, label, tone]) => (
          <div key={label} className={`app-row mb-1.5 flex items-center gap-2 p-2 ${CARD}`}>
            <Tile icon={Icon} tone={tone} />
            <p className="flex-1 text-[9.5px] font-semibold text-slate-800">{label}</p>
            <ChevronRight className="h-3 w-3 text-slate-300" />
          </div>
        ))}
      </div>
      <BottomNav active={4} />
    </div>
  );
}

export function SubscriptionScreen() {
  return (
    <div className="relative flex h-full flex-col px-3">
      <TopBar title="Subscription & Billing" />
      <div className="rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 p-3 text-center text-white shadow-lg shadow-blue-600/30">
        <span className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
          <Crown className="h-4 w-4" />
        </span>
        <p className="text-[11px] font-extrabold">Get Premium</p>
        <p className="mt-0.5 text-[20px] font-extrabold">
          $2.99<span className="text-[9px] font-semibold text-white/80"> / month</span>
        </p>
        <p className="text-[8px] text-white/80">7-day free trial included</p>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {[
          'Unlimited purchases & assets',
          'Warranty & return reminders',
          'Receipt cloud storage',
          'Priority support',
        ].map((f) => (
          <li key={f} className="app-row flex items-center gap-2 text-[9.5px] font-semibold text-slate-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check className="h-2.5 w-2.5" />
            </span>
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto pb-3">
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-[10px] font-bold text-white shadow-md shadow-blue-600/30">
          <Sparkles className="h-3.5 w-3.5" /> Start free trial
        </div>
      </div>
    </div>
  );
}

export const SCREEN_WALLET = Wallet;
