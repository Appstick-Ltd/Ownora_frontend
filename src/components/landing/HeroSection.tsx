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
  { name: 'MacBook Pro 14" M3', sub: 'AppleCare+ Coverage', badge: '18 mos left', tone: 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30' },
  { name: 'Sony WH-1000XM5', sub: 'Retailer Return Cutoff', badge: '9 days left', tone: 'bg-amber-500/15 text-amber-700 border border-amber-500/30' },
  { name: 'LG C3 55" OLED TV', sub: 'Manufacturer Warranty', badge: 'Ends in 24d', tone: 'bg-rose-500/15 text-rose-700 border border-rose-500/30' },
];

const NODES = [
  { icon: FileText, label: 'Receipts', x: 8, y: 17, tone: 'text-sky-600 bg-sky-50 ring-sky-200' },
  { icon: BellRing, label: 'Alerts', x: 19, y: 52, tone: 'text-amber-600 bg-amber-50 ring-amber-200' },
  { icon: ShoppingBag, label: 'Purchases', x: 10, y: 81, tone: 'text-violet-600 bg-violet-50 ring-violet-200' },
  { icon: TrendingUp, label: 'Asset value', x: 92, y: 23, tone: 'text-emerald-600 bg-emerald-50 ring-emerald-200' },
  { icon: ShieldCheck, label: 'Warranty', x: 81, y: 56, tone: 'text-blue-600 bg-blue-50 ring-blue-200' },
  { icon: Layers, label: 'Serial numbers', x: 90, y: 84, tone: 'text-rose-600 bg-rose-50 ring-rose-200' },
];

/** Circuit-style connectors (viewBox 1100 x 640) from each node to the phone. */
const LINES = [
  'M88 109 H300 V190 H392',
  'M209 333 H392',
  'M110 518 H250 V430 H392',
  'M1012 147 H800 V215 H708',
  'M891 358 H708',
  'M990 538 H850 V440 H708',
];

interface HeroSectionProps {
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function HeroSection({ onSectionJump }: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState<AppTabKey>('purchase');

  const sectionRef = useRef<HTMLElement | null>(null);
  const pulseDotRef = useRef<HTMLSpanElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // The phone preview is a static demo, so amounts are always shown in USD.
  const currency = 'USD';
  const convert = (usd: number) => usd;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Staggered entrance for the hero copy.
      gsap.from('.hero-in', {
        autoAlpha: 0,
        y: 30,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
      if (showcaseRef.current) {
        gsap.from(showcaseRef.current, {
          autoAlpha: 0,
          x: 40,
          scale: 0.96,
          duration: 1,
          delay: 0.25,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
        gsap.to(showcaseRef.current, {
          y: -8,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.3,
        });
      }
      gsap.utils.toArray<HTMLElement>('.hero-chip').forEach((chip, idx) => {
        gsap.to(chip, {
          y: idx % 2 === 0 ? -12 : 12,
          duration: 2.6 + idx * 0.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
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

  // Phone follows the pointer with a gentle 3D tilt (desktop only).
  useEffect(() => {
    const section = sectionRef.current;
    const phone = section?.querySelector<HTMLElement>('.landing-phone');
    if (!section || !phone) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;

    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(phone, {
        rotateY: nx * 10,
        rotateX: -ny * 6,
        transformPerspective: 1100,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };
    const onLeave = () =>
      gsap.to(phone, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power3.out' });

    section.addEventListener('pointermove', onMove);
    section.addEventListener('pointerleave', onLeave);
    return () => {
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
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
  }, [activeTab]);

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
      className="pt-8 pb-10 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered copy */}
        <div className="mx-auto max-w-4xl min-w-0 text-center space-y-5 sm:space-y-6">
          <span className="hero-in landing-eyebrow">
            <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
            Personal Purchase &amp; Warranty Vault
          </span>

          <h1 className="hero-in text-[2.1rem] sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem] text-slate-900">
            Keep every receipt, resale value &amp; warranty in{' '}
            <span className="ownora-text-flow">one smart vault.</span>
          </h1>

          <p className="hero-in mx-auto text-[15.5px] sm:text-[17.5px] text-slate-600 leading-[1.65] max-w-xl">
            Save every purchase with its invoice and warranty receipt, track
            what your assets are worth over time, and get alerted before a
            warranty or return period ends.
          </p>

          <div className="hero-in flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-1">
            <a
              href="#download"
              onClick={(e) => onSectionJump(e, 'download')}
              className="ownora-btn-primary w-full sm:w-auto min-h-[50px] px-7 py-3 text-[15px]"
            >
              <span>Download the App</span>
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

          <div className="hero-in mx-auto max-w-2xl pt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-slate-200">
            {[
              { value: 'Invoice + Warranty', label: 'Receipts saved per purchase' },
              { value: 'Asset Tracking', label: 'Value recorded over time' },
              { value: '30-day Alerts', label: 'Warranty & return deadlines' },
            ].map((stat) => (
              <div key={stat.value} className="sm:px-4">
                <p className="text-sm font-bold text-slate-900">{stat.value}</p>
                <p className="text-xs text-slate-500 sm:mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Phone mockup with circuit connectors */}
        <div className="relative mx-auto mt-10 sm:mt-14 w-full max-w-[1100px] lg:h-[600px]">
          {/* connectors + travelling pulses */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1100 640"
            preserveAspectRatio="none"
            className="hidden lg:block absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="hero-pulse" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#0162FD" stopOpacity="0" />
                <stop offset="60%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            {LINES.map((d, i) => (
              <g key={d}>
                <path d={d} fill="none" stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                <path
                  d={d}
                  fill="none"
                  stroke="url(#hero-pulse)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="9 91"
                  vectorEffect="non-scaling-stroke"
                  className="landing-flow"
                  style={{ animationDelay: `${i * 0.55}s` }}
                />
              </g>
            ))}
          </svg>

          {NODES.map((n) => (
            <div
              key={n.label}
              className="hidden lg:block absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <div className="hero-chip flex flex-col items-center gap-1.5">
                <span
                  className={`h-16 w-16 rounded-full ring-4 ring-white shadow-[0_16px_34px_-12px_rgba(30,64,175,0.45)] flex items-center justify-center border ${n.tone}`}
                >
                  <n.icon className="h-7 w-7" />
                </span>
                <span className="rounded-lg bg-white/90 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm">
                  {n.label}
                </span>
              </div>
            </div>
          ))}

          {/* rotating halo behind the phone */}
          <div
            aria-hidden="true"
            className="landing-ring pointer-events-none absolute left-1/2 top-[8%] h-[520px] w-[520px] -translate-x-1/2 rounded-full"
          />

          <div ref={showcaseRef} className="relative z-20 mx-auto w-[268px] sm:w-[280px] lg:w-[290px]">
          <div className="landing-phone overflow-hidden flex flex-col h-[560px] sm:h-[580px] lg:h-[596px]">
            {/* Top Bar */}
            <div className="px-4 pt-9 pb-2.5 border-b border-slate-100 flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-white border border-slate-200 p-0.5 flex items-center justify-center shrink-0">
                <img
                  src="/ownora-logo.png"
                  alt="Ownora"
                  width={24}
                  height={24}
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                Ownora Vault
              </span>
            </div>

              {/* Summary Card */}
              <div className="p-3 space-y-2.5 flex-1 min-h-0 overflow-hidden">
                <div
                  ref={summaryRef}
                  className="rounded-lg ownora-gradient-flow p-3.5 text-white flex items-center justify-between gap-3 shadow-lg shadow-blue-600/25"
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
                    <p className="text-[22px] font-extrabold mt-0.5 tabular-nums truncate">
                      {activeTab === 'purchase'
                        ? formatMoney(convert(3646), currency)
                        : activeTab === 'assets'
                          ? formatMoney(convert(3060), currency)
                          : activeTab === 'warranty'
                            ? '3 Covered'
                            : 'Ownora Pro'}
                    </p>
                  </div>
                  <span className="rounded-lg bg-white/20 backdrop-blur-xs px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] font-bold text-white shrink-0">
                    {activeTab === 'purchase'
                      ? '3 Receipts'
                      : activeTab === 'assets'
                        ? '76% Retained'
                        : activeTab === 'warranty'
                          ? '2 Alerts'
                          : 'Active'}
                  </span>
                </div>

                {/* Tab Content Rows */}
                <div>
                  <div ref={listRef} className="space-y-2">
                    {activeTab === 'purchase'
                      ? PURCHASE_LIST.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-lg bg-white border border-slate-200/80 px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 hover:border-sky-500/40 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                              <FileText className="h-3 w-3 text-sky-600 shrink-0" />
                              {item.meta}
                            </p>
                          </div>
                          <p className="text-[13px] font-extrabold text-slate-900 tabular-nums shrink-0">
                            {formatMoney(convert(item.usd), currency)}
                          </p>
                        </div>
                      ))
                      : null}

                    {activeTab === 'assets'
                      ? ASSET_LIST.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-lg bg-white border border-slate-200/80 px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 hover:border-emerald-500/40 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                              Paid {formatMoney(convert(item.boughtUsd), currency)}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[13px] font-extrabold text-emerald-600 tabular-nums inline-flex items-center gap-1">
                              <TrendingUp className="h-3.5 w-3.5" />
                              {formatMoney(convert(item.currentUsd), currency)}
                            </p>
                            <p className="text-[10.5px] font-semibold text-slate-500">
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
                          className="rounded-lg bg-white border border-slate-200/80 px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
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
                        { label: 'Membership', value: 'Ownora Pro' },
                        { label: 'Profile & Security', value: 'Password, email, OTP' },
                        { label: 'Referral Bonus', value: 'Free Pro days' },
                        { label: 'Alerts', value: '30 days before expiry' },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="rounded-lg bg-white border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-3"
                        >
                          <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1.5">
                            <BellRing className="h-3.5 w-3.5 text-sky-600" />
                            {row.label}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            {row.value}
                          </span>
                        </div>
                      ))
                      : null}
                  </div>
                </div>
              </div>

              {/* Bottom App Tabs */}
              <div className="border-t border-slate-200/80 bg-white px-2 pt-2 pb-3.5 grid grid-cols-4 gap-1 shrink-0 relative">
                {APP_TABS.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[11px] font-semibold transition-all cursor-pointer ${isActive
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
