'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { formatMoney } from '../../lib/format';
import { EASE_OUT_QUINT, Reveal } from './MotionPrimitives';
import { GUIDE_ARTICLES, type SupportedCurrency } from './landingData';

export function GuidesSection() {
  const [guideMode, setGuideMode] = useState<'articles' | 'estimator'>('articles');
  const [selectedGuideId, setSelectedGuideId] = useState<string>('receipts');
  const [purchasePrice, setPurchasePrice] = useState<number>(1500);
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [yearsOwned, setYearsOwned] = useState<number>(2);
  const [depreciationRate, setDepreciationRate] = useState<number>(15);
  const [warrantyMonths, setWarrantyMonths] = useState<number>(24);

  const activeGuide =
    GUIDE_ARTICLES.find((g) => g.id === selectedGuideId) ?? GUIDE_ARTICLES[0];

  const estimate = useMemo(() => {
    const safePrice = Math.max(
      0,
      Number.isFinite(purchasePrice) ? purchasePrice : 0,
    );
    const safeYears = Math.max(0, Math.min(15, yearsOwned));
    const safeRate = Math.max(0, Math.min(50, depreciationRate)) / 100;
    const retainedFactor = Math.pow(1 - safeRate, safeYears);
    const currentValue = Math.round(safePrice * retainedFactor * 100) / 100;
    const valueLost = Math.max(
      0,
      Math.round((safePrice - currentValue) * 100) / 100,
    );
    const retainedPct =
      safePrice > 0 ? Math.round((currentValue / safePrice) * 100) : 0;
    const remainingWarrantyMonths = Math.max(0, warrantyMonths - safeYears * 12);
    return {
      currentValue,
      valueLost,
      retainedPct,
      remainingWarrantyMonths,
    };
  }, [purchasePrice, yearsOwned, depreciationRate, warrantyMonths]);

  return (
    <section id="blog-guides" className="scroll-mt-20 py-10 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0162FD]">
              Guides
            </p>
            <h2 className="mt-1.5 text-[1.5rem] sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-[-0.025em] text-[#0F172A] leading-[1.16]">
              Guides &amp; calculator
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex rounded-xl bg-[#F4F7FB] p-1 w-full sm:w-auto">
            {(
              [
                { key: 'articles', label: 'Guides' },
                { key: 'estimator', label: 'Resale Estimator' },
              ] as const
            ).map((tab) => {
              const isActive = guideMode === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setGuideMode(tab.key)}
                  className={`relative rounded-lg px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="guides-mode-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-lg bg-[#0162FD]"
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <AnimatePresence mode="wait">
            {guideMode === 'articles' ? (
              <motion.div
                key="articles-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT_QUINT }}
                className="rounded-2xl sm:rounded-3xl bg-[#F4F7FB] p-3.5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-start"
              >
                <div className="lg:col-span-5 min-w-0 grid grid-cols-1 gap-2 sm:gap-2.5">
                  {GUIDE_ARTICLES.map((guide) => {
                    const isSelected = guide.id === activeGuide.id;
                    return (
                      <button
                        key={guide.id}
                        type="button"
                        onClick={() => setSelectedGuideId(guide.id)}
                        className={`w-full text-left rounded-xl sm:rounded-2xl p-3.5 sm:p-4 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#0162FD] text-white'
                            : 'bg-white text-[#0F172A] hover:bg-[#EFF5FF]'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-bold ${
                            isSelected ? 'text-blue-100' : 'text-[#0162FD]'
                          }`}
                        >
                          {guide.tag} &bull; {guide.readTime}
                        </span>
                        <p className="mt-1 text-sm sm:text-[15px] font-bold leading-snug">
                          {guide.title}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7 min-w-0 rounded-xl sm:rounded-2xl bg-white p-4 sm:p-7">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeGuide.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: EASE_OUT_QUINT }}
                      className="space-y-3.5 sm:space-y-4"
                    >
                      <h3 className="text-[17px] sm:text-xl font-bold text-[#0F172A] leading-snug">
                        {activeGuide.title}
                      </h3>
                      <p className="text-[13.5px] sm:text-sm text-[#475569] leading-relaxed">
                        {activeGuide.body}
                      </p>

                      <ul className="pt-1.5 space-y-2 sm:space-y-2.5">
                        {activeGuide.checklist.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[13px] sm:text-sm text-[#1E293B]"
                          >
                            <Check className="h-4 w-4 text-[#059669] shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="estimator-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT_QUINT }}
                className="rounded-2xl sm:rounded-3xl bg-[#F4F7FB] p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center"
              >
                <div className="lg:col-span-7 min-w-0 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Purchase Price
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={purchasePrice}
                        onChange={(e) =>
                          setPurchasePrice(Number(e.target.value) || 0)
                        }
                        className="w-full h-11 rounded-xl bg-white px-3.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0162FD]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Currency
                      </label>
                      <select
                        value={currency}
                        onChange={(e) =>
                          setCurrency(e.target.value as SupportedCurrency)
                        }
                        className="w-full h-11 rounded-xl bg-white px-3.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0162FD]"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="BDT">BDT (৳)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Years Owned ({yearsOwned} yr{yearsOwned === 1 ? '' : 's'})
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={10}
                        value={yearsOwned}
                        onChange={(e) => setYearsOwned(Number(e.target.value))}
                        className="w-full accent-[#0162FD] mt-2.5 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Warranty Term
                      </label>
                      <select
                        value={warrantyMonths}
                        onChange={(e) =>
                          setWarrantyMonths(Number(e.target.value))
                        }
                        className="w-full h-11 rounded-xl bg-white px-3.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0162FD]"
                      >
                        <option value={12}>12 Months</option>
                        <option value={24}>24 Months</option>
                        <option value={36}>36 Months</option>
                        <option value={60}>60 Months</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-[#334155] mb-1.5">
                      <span>Annual Depreciation</span>
                      <span className="text-[#0162FD]">
                        {depreciationRate}% / yr
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={40}
                      step={5}
                      value={depreciationRate}
                      onChange={(e) =>
                        setDepreciationRate(Number(e.target.value))
                      }
                      className="w-full accent-[#0162FD] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="lg:col-span-5 min-w-0 space-y-3">
                  <div className="rounded-2xl ownora-gradient text-white p-5 sm:p-6">
                    <div className="flex items-center justify-between text-xs text-white/85">
                      <span>Estimated Resale</span>
                      <span className="rounded-lg bg-white/20 px-2.5 py-0.5 font-bold text-white tabular-nums">
                        {estimate.retainedPct}% retained
                      </span>
                    </div>
                    <p className="text-[clamp(1.625rem,3.2vw,2rem)] font-extrabold mt-2 tabular-nums">
                      {formatMoney(estimate.currentValue, currency)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-[11px] font-semibold text-[#64748B]">
                        Depreciated
                      </p>
                      <p className="text-base sm:text-lg font-bold text-[#0F172A] mt-1 tabular-nums">
                        {formatMoney(estimate.valueLost, currency)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-[11px] font-semibold text-[#64748B]">
                        Warranty Left
                      </p>
                      <p
                        className={`text-base sm:text-lg font-bold mt-1 tabular-nums ${
                          estimate.remainingWarrantyMonths > 0
                            ? 'text-[#059669]'
                            : 'text-[#B45309]'
                        }`}
                      >
                        {estimate.remainingWarrantyMonths > 0
                          ? `${estimate.remainingWarrantyMonths} Mos`
                          : 'Expired'}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
