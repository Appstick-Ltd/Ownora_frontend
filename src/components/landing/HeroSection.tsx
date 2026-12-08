'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  BellRing,
  FileText,
  Layers,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatMoney } from '../../lib/format';
import { GsapTiltCard } from './MotionPrimitives';
import { CURRENCY_RATES, type SupportedCurrency } from './landingData';

type AppTabKey = 'purchase' | 'assets' | 'warranty' | 'more';

const APP_TABS: { key: AppTabKey; label: string; icon: typeof ShoppingBag }[] = [
  { key: 'purchase', label: 'Purchase', icon: ShoppingBag },
  { key: 'assets', label: 'Assets', icon: Wallet },
  { key: 'warranty', label: 'Warranty', icon: ShieldCheck },
  { key: 'more', label: 'More', icon: Layers },
];

const PURCHASE_LIST = [
  { name: 'MacBook Pro 14" M3', meta: 'Apple Store · Invoice.pdf', usd: 1999 },
  { name: 'Sony WH-1000XM5', meta: 'Amazon · Receipt.jpg', usd: 348 },
  { name: 'LG C3 55" OLED TV', meta: 'Best Buy · Serial saved', usd: 1299 },
];

const ASSET_LIST = [
  { name: 'MacBook Pro 14" M3', boughtUsd: 1999, currentUsd: 1580, change: '-21%' },
  { name: 'LG C3 55" OLED TV', boughtUsd: 1299, currentUsd: 960, change: '-26%' },
  { name: 'Breville Barista Express', boughtUsd: 699, currentUsd: 520, change: '-25%' },
];

const WARRANTY_LIST = [
  { name: 'MacBook Pro 14" M3', sub: 'AppleCare+ Coverage', badge: '18 mos left', tone: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30' },
  { name: 'Sony WH-1000XM5', sub: 'Retailer Return Cutoff', badge: '9 days left', tone: 'bg-amber-500/15 text-amber-300 border border-amber-400/30' },
  { name: 'LG C3 55" OLED TV', sub: 'Manufacturer Warranty', badge: 'Ends in 24d', tone: 'bg-rose-500/15 text-rose-300 border border-rose-400/30' },
];

interface HeroSectionProps {
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function HeroSection({ onSectionJump }: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState<AppTabKey>('purchase');
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');

  const sectionRef = useRef<HTMLElement | null>(null);
  const pulseDotRef = useRef<HTMLSpanElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const rate = CURRENCY_RATES[currency];
  const convert = (usd: number) => Math.round(usd * rate);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (showcaseRef.current) {
        gsap.from(showcaseRef.current, {
          y: 24,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
        });
        gsap.to(showcaseRef.current, {
          y: -8,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.8,
        });
      }
      if (pulseDotRef.current) {
        gsap.to(pulseDotRef.current, {
          scale: 2.1,
          opacity: 0,
          duration: 1.5,
          repeat: -1,
          ease: 'power1.out',
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const summary = summaryRef.current;
    if (!summary) return;

    const tween = gsap.fromTo(
      summary,
      { autoAlpha: 0.65, y: 6 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.32,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
      },
    );
    return () => {
      tween.kill();
    };
  }, [activeTab, currency]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const list = listRef.current;
    if (!list) return;

    const tween = gsap.fromTo(
      list.children,
      { autoAlpha: 0, y: 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.35,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
      },
    );
    return () => {
      tween.kill();
    };
  }, [activeTab]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="pt-10 pb-16 sm:pt-16 sm:pb-22 lg:pt-20 lg:pb-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 min-w-0 space-y-5 sm:space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-400/30 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span
                ref={pulseDotRef}
                className="absolute inline-flex h-full w-full rounded-full bg-emerald-400"
              />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            Personal Purchase &amp; Warranty Vault
          </span>

          <h1 className="text-[2rem] sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-[-0.035em] text-white leading-[1.08]">
            Keep every receipt, resale value &amp; warranty in{' '}
            <span className="bg-gradient-to-r from-[#60A5FA] via-[#22D3EE] to-[#34D399] bg-clip-text text-transparent">
              one smart vault.
            </span>
          </h1>

          <p className="text-[15.5px] sm:text-[17.5px] text-slate-300 leading-[1.65] max-w-xl">
            Store invoice PDFs and receipt photos, monitor asset depreciation
            across four currencies, and catch return cutoffs and warranty
            deadlines early.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
            <a
              href="#subscriptions"
              onClick={(e) => onSectionJump(e, 'subscriptions')}
              className="ownora-btn-primary w-full sm:w-auto min-h-[50px] px-7 py-3 text-[15px]"
            >
              <span>Explore Plans</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#workflow"
              onClick={(e) => onSectionJump(e, 'workflow')}
              className="ownora-btn-secondary w-full sm:w-auto min-h-[50px] px-6 py-3 text-[15px]"
            >
              <span>See How It Works</span>
            </a>
          </div>

          <div className="pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-white/10">
            {[
              { value: '4 Currencies', label: 'USD · EUR · GBP · BDT' },
              { value: 'PDF & Photo', label: 'Verified receipt proof' },
              { value: '30d & 7d', label: 'Proactive expiry alerts' },
            ].map((stat, idx) => (
              <div
                key={stat.value}
                className={`flex sm:block items-center justify-between ${idx === 0 ? 'sm:pr-4' : idx === 1 ? 'sm:px-4' : 'sm:pl-4'
                  }`}
              >
                <p className="text-sm font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 sm:mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Floating 3D Cursor-Tilt Glass Vault Showcase */}
        <div className="lg:col-span-6 min-w-0 flex justify-center lg:justify-end">
          <div ref={showcaseRef} className="w-full max-w-[440px]">
            <GsapTiltCard
              maxTilt={7}
              className="w-full flex flex-col shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8),0_0_40px_rgba(14,165,233,0.16)]"
            >
              {/* Top Bar */}
              <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-7 w-7 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
                    <img
                      src="/ownora-logo.png"
                      alt="Ownora"
                      width={24}
                      height={24}
                      className="h-full w-full rounded-md object-contain"
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-white truncate">
                    Ownora Vault
                  </span>
                </div>

                <div className="inline-flex rounded-lg bg-white/[0.06] border border-white/10 p-0.5 shrink-0">
                  {(['USD', 'EUR', 'GBP', 'BDT'] as SupportedCurrency[]).map(
                    (code) => {
                      const active = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer ${active
                              ? 'bg-gradient-to-r from-[#0EA5E9] to-[#0162FD] text-white shadow-sm'
                              : 'text-slate-400 hover:text-white'
                            }`}
                        >
                          {code}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Summary Card */}
              <div className="p-3.5 sm:p-4 space-y-3">
                <div
                  ref={summaryRef}
                  className="rounded-2xl ownora-gradient-flow p-4 sm:p-5 text-white flex items-center justify-between gap-3 shadow-lg shadow-blue-600/25"
                >
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-white/85">
                      {activeTab === 'purchase'
                        ? 'Logged Purchases'
                        : activeTab === 'assets'
                          ? 'Tracked Assets Value'
                          : activeTab === 'warranty'
                            ? 'Active Warranties'
                            : 'Active Plan'}
                    </p>
                    <p className="text-2xl sm:text-[26px] font-extrabold mt-0.5 tabular-nums truncate">
                      {activeTab === 'purchase'
                        ? formatMoney(convert(3646), currency)
                        : activeTab === 'assets'
                          ? formatMoney(convert(3060), currency)
                          : activeTab === 'warranty'
                            ? '3 Covered'
                            : 'Ownora Pro'}
                    </p>
                  </div>
                  <span className="rounded-xl bg-white/20 backdrop-blur-xs px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] font-bold text-white shrink-0">
                    {activeTab === 'purchase'
                      ? '3 Receipts'
                      : activeTab === 'assets'
                        ? '76% Retained'
                        : activeTab === 'warranty'
                          ? '2 Alerts'
                          : currency}
                  </span>
                </div>

                {/* Tab Content Rows */}
                <div className="min-h-[214px]">
                  <div ref={listRef} className="space-y-2">
                    {activeTab === 'purchase'
                      ? PURCHASE_LIST.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.08] hover:border-sky-400/40 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                              <FileText className="h-3 w-3 text-sky-400 shrink-0" />
                              {item.meta}
                            </p>
                          </div>
                          <p className="text-[13px] font-extrabold text-white tabular-nums shrink-0">
                            {formatMoney(convert(item.usd), currency)}
                          </p>
                        </div>
                      ))
                      : null}

                    {activeTab === 'assets'
                      ? ASSET_LIST.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.08] hover:border-emerald-400/40 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                              Paid {formatMoney(convert(item.boughtUsd), currency)}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[13px] font-extrabold text-emerald-400 tabular-nums inline-flex items-center gap-1">
                              <TrendingUp className="h-3.5 w-3.5" />
                              {formatMoney(convert(item.currentUsd), currency)}
                            </p>
                            <p className="text-[10.5px] font-semibold text-slate-400">
                              {item.change}
                            </p>
                          </div>
                        </div>
                      ))
                      : null}

                    {activeTab === 'warranty'
                      ? WARRANTY_LIST.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.08] transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {item.sub}
                            </p>
                          </div>
                          <span
                            className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold shrink-0 ${item.tone}`}
                          >
                            {item.badge}
                          </span>
                        </div>
                      ))
                      : null}

                    {activeTab === 'more'
                      ? [
                        { label: 'Membership', value: 'Ownora Pro (7d Trial)' },
                        { label: 'Currencies', value: 'USD · EUR · GBP · BDT' },
                        { label: 'Referral Bonus', value: '+7 Pro Days / Invite' },
                        { label: 'Alerts', value: '30d & 7d Before Expiry' },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
                        >
                          <span className="text-xs font-medium text-slate-400 inline-flex items-center gap-1.5">
                            <BellRing className="h-3.5 w-3.5 text-sky-400" />
                            {row.label}
                          </span>
                          <span className="text-xs font-bold text-white">
                            {row.value}
                          </span>
                        </div>
                      ))
                      : null}
                  </div>
                </div>
              </div>

              {/* Bottom App Tabs */}
              <div className="border-t border-white/10 bg-white/[0.02] px-2 py-2 grid grid-cols-4 gap-1">
                {APP_TABS.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[11px] font-semibold transition-all cursor-pointer ${isActive
                          ? 'bg-[#0162FD]/25 text-sky-300 border border-sky-400/30'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                        }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </GsapTiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
