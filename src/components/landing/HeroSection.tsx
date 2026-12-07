'use client';

import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import { EASE_OUT_QUINT } from './MotionPrimitives';
import { CURRENCY_RATES, type SupportedCurrency } from './landingData';

type AppTabKey = 'purchase' | 'assets' | 'warranty' | 'more';

const APP_TABS: { key: AppTabKey; label: string; icon: typeof ShoppingBag }[] = [
  { key: 'purchase', label: 'Purchase', icon: ShoppingBag },
  { key: 'assets', label: 'Assets', icon: Wallet },
  { key: 'warranty', label: 'Warranty', icon: ShieldCheck },
  { key: 'more', label: 'More', icon: Layers },
];

const PURCHASE_LIST = [
  { name: 'MacBook Pro 14" M3', meta: 'Apple Store • Invoice.pdf', usd: 1999 },
  { name: 'Sony WH-1000XM5', meta: 'Amazon • Receipt.jpg', usd: 348 },
  { name: 'LG C3 55" OLED TV', meta: 'Best Buy • Serial saved', usd: 1299 },
];

const ASSET_LIST = [
  { name: 'MacBook Pro 14" M3', boughtUsd: 1999, currentUsd: 1580, change: '-21%' },
  { name: 'LG C3 55" OLED TV', boughtUsd: 1299, currentUsd: 960, change: '-26%' },
  { name: 'Breville Barista Express', boughtUsd: 699, currentUsd: 520, change: '-25%' },
];

const WARRANTY_LIST = [
  { name: 'MacBook Pro 14" M3', sub: 'AppleCare+ Coverage', badge: '18 mos left', tone: 'bg-[#ECFDF5] text-[#059669]' },
  { name: 'Sony WH-1000XM5', sub: 'Retailer Return Cutoff', badge: '9 days left', tone: 'bg-[#FFFBEB] text-[#B45309]' },
  { name: 'LG C3 55" OLED TV', sub: 'Manufacturer Warranty', badge: 'Ends in 24d', tone: 'bg-[#FEF2F2] text-[#DC2626]' },
];

interface HeroSectionProps {
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function HeroSection({ onSectionJump }: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState<AppTabKey>('purchase');
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');

  const rate = CURRENCY_RATES[currency];
  const convert = (usd: number) => Math.round(usd * rate);

  return (
    <section id="home" className="pt-7 pb-12 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 min-w-0 space-y-4 sm:space-y-6">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
            className="inline-flex items-center gap-2 rounded-full bg-[#EFF5FF] px-3.5 py-1.5 text-[11px] font-bold text-[#0162FD]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#0162FD]" />
            Purchase &amp; Warranty Vault
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: EASE_OUT_QUINT }}
            className="text-[1.75rem] sm:text-4xl lg:text-[3.05rem] font-extrabold tracking-[-0.03em] text-[#0F172A] leading-[1.12]"
          >
            Purchases, assets &amp; warranties in one vault.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT_QUINT }}
            className="text-[15px] sm:text-base lg:text-[17px] text-[#475569] leading-relaxed max-w-lg"
          >
            Save receipts, track resale value, and catch warranty deadlines
            early.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT_QUINT }}
            className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1"
          >
            <a
              href="#subscriptions"
              onClick={(e) => onSectionJump(e, 'subscriptions')}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0162FD] px-6 py-3 text-sm font-bold text-white hover:bg-[#004ED0] active:scale-[0.98] transition-all"
            >
              <span>View Plans</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#workflow"
              onClick={(e) => onSectionJump(e, 'workflow')}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center rounded-xl bg-[#EFF5FF] px-6 py-3 text-sm font-bold text-[#0F172A] hover:bg-[#DFEAFE] active:scale-[0.98] transition-all"
            >
              <span>How It Works</span>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25, ease: EASE_OUT_QUINT }}
            className="pt-2 grid grid-cols-3 gap-2 sm:gap-3.5 max-w-md"
          >
            {[
              { value: '4 Currencies', label: 'USD · EUR · GBP · BDT' },
              { value: 'PDF & Photo', label: 'Receipt vault' },
              { value: '30d & 7d', label: 'Expiry alerts' },
            ].map((stat) => (
              <div
                key={stat.value}
                className="rounded-xl sm:rounded-2xl bg-[#F4F7FB] px-2.5 py-2.5 sm:p-3.5"
              >
                <p className="text-[11px] sm:text-sm font-extrabold text-[#0F172A] leading-tight">
                  {stat.value}
                </p>
                <p className="text-[10px] sm:text-[11px] text-[#64748B] mt-0.5 leading-tight">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: Sleek Ownora Mobile Device Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT_QUINT }}
          className="lg:col-span-6 min-w-0 flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-[400px] sm:max-w-[430px] rounded-[28px] sm:rounded-[34px] bg-[#DCEAFF] p-2 sm:p-3.5">
            <div className="rounded-[22px] sm:rounded-[24px] bg-[#F1F5F9] overflow-hidden flex flex-col">
              {/* Top App Bar */}
              <div className="bg-white px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src="/ownora-logo.png"
                    alt="Ownora"
                    className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg object-contain shrink-0"
                  />
                  <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                    Ownora Vault
                  </span>
                </div>

                <div className="inline-flex rounded-lg bg-[#F1F5F9] p-0.5 shrink-0">
                  {(['USD', 'EUR', 'GBP', 'BDT'] as SupportedCurrency[]).map(
                    (code) => {
                      const active = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`relative px-1.5 sm:px-2 py-1 rounded-md text-[9.5px] sm:text-[10px] font-bold transition-colors cursor-pointer ${
                            active
                              ? 'text-white'
                              : 'text-[#64748B] hover:text-[#0F172A]'
                          }`}
                        >
                          {active ? (
                            <motion.span
                              layoutId="hero-currency-pill"
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 34,
                              }}
                              className="absolute inset-0 rounded-md bg-[#0162FD]"
                            />
                          ) : null}
                          <span className="relative z-10">{code}</span>
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Ownora Gradient Summary Card */}
              <div className="p-3 sm:p-4 pb-1.5 sm:pb-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeTab}-${currency}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_QUINT }}
                    className="rounded-2xl ownora-gradient p-3.5 sm:p-5 text-white flex items-center justify-between gap-2.5 sm:gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider text-white/85">
                        {activeTab === 'purchase'
                          ? 'Logged Purchases'
                          : activeTab === 'assets'
                            ? 'Tracked Assets Value'
                            : activeTab === 'warranty'
                              ? 'Active Warranties'
                              : 'Active Plan'}
                      </p>
                      <p className="text-xl sm:text-[26px] font-extrabold mt-0.5 tabular-nums truncate">
                        {activeTab === 'purchase'
                          ? formatMoney(convert(3646), currency)
                          : activeTab === 'assets'
                            ? formatMoney(convert(3060), currency)
                            : activeTab === 'warranty'
                              ? '3 Covered'
                              : 'Ownora Pro'}
                      </p>
                    </div>
                    <span className="rounded-xl bg-white/20 backdrop-blur-xs px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10.5px] sm:text-[11px] font-bold text-white shrink-0">
                      {activeTab === 'purchase'
                        ? '3 Receipts'
                        : activeTab === 'assets'
                          ? '76% Retained'
                          : activeTab === 'warranty'
                            ? '2 Alerts'
                            : currency}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Tab Content Rows */}
              <div className="px-3 sm:px-4 py-2 min-h-[200px] sm:min-h-[218px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_QUINT }}
                    className="space-y-2"
                  >
                    {activeTab === 'purchase'
                      ? PURCHASE_LIST.map((item) => (
                          <div
                            key={item.name}
                            className="rounded-xl bg-white px-3.5 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate">
                                {item.name}
                              </p>
                              <p className="text-[10.5px] text-[#64748B] truncate flex items-center gap-1 mt-0.5">
                                <FileText className="h-3 w-3 text-[#0162FD]" />
                                {item.meta}
                              </p>
                            </div>
                            <p className="text-xs sm:text-[13px] font-extrabold text-[#0F172A] tabular-nums shrink-0">
                              {formatMoney(convert(item.usd), currency)}
                            </p>
                          </div>
                        ))
                      : null}

                    {activeTab === 'assets'
                      ? ASSET_LIST.map((item) => (
                          <div
                            key={item.name}
                            className="rounded-xl bg-white px-3.5 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate">
                                {item.name}
                              </p>
                              <p className="text-[10.5px] text-[#64748B] tabular-nums mt-0.5">
                                Paid {formatMoney(convert(item.boughtUsd), currency)}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs sm:text-[13px] font-extrabold text-[#059669] tabular-nums inline-flex items-center gap-1">
                                <TrendingUp className="h-3.5 w-3.5" />
                                {formatMoney(convert(item.currentUsd), currency)}
                              </p>
                              <p className="text-[10px] font-semibold text-[#64748B]">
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
                            className="rounded-xl bg-white px-3.5 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate">
                                {item.name}
                              </p>
                              <p className="text-[10.5px] text-[#64748B] truncate mt-0.5">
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
                          { label: 'Currencies', value: 'USD • EUR • GBP • BDT' },
                          { label: 'Referral Bonus', value: '+7 Pro Days / Invite' },
                          { label: 'Alerts', value: '30d & 7d Before Expiry' },
                        ].map((row) => (
                          <div
                            key={row.label}
                            className="rounded-xl bg-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                          >
                            <span className="text-xs font-medium text-[#64748B] inline-flex items-center gap-1.5">
                              <BellRing className="h-3.5 w-3.5 text-[#0162FD]" />
                              {row.label}
                            </span>
                            <span className="text-xs font-bold text-[#0F172A]">
                              {row.value}
                            </span>
                          </div>
                        ))
                      : null}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* App Bottom Tabs */}
              <div className="bg-white px-2 py-2 grid grid-cols-4 gap-1">
                {APP_TABS.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[10.5px] font-bold transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#0162FD]'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="hero-app-tab-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 rounded-xl bg-[#EFF5FF]"
                        />
                      ) : null}
                      <tab.icon className="relative z-10 h-4 w-4" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
