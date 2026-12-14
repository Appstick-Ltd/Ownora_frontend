'use client';

import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { GsapTiltCard, Reveal } from './MotionPrimitives';
import { currencySymbol } from '../../lib/currency';
import { CurrencySelect } from './CurrencySelect';
import type { SupportedCurrency } from './landingData';

/** Amount with the same symbol the currency dropdown shows (e.g. ৳1,200, €900, UYI 324). */
function formatInCurrency(amount: number, currency: string): string {
  const value = Number.isFinite(amount) ? amount : 0;
  const number = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
  const symbol = currencySymbol(currency);
  // Letter-only symbols (codes like UYI, CHF) read better with a space.
  return /^[A-Za-z]+$/.test(symbol) ? `${symbol} ${number}` : `${symbol}${number}`;
}

export function GuidesSection() {
  const [purchasePrice, setPurchasePrice] = useState<number>(1500);
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [yearsOwned, setYearsOwned] = useState<number>(2);
  const [depreciationRate, setDepreciationRate] = useState<number>(15);
  const [warrantyMonths, setWarrantyMonths] = useState<number>(24);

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
    const remainingWarrantyMonths = Math.max(
      0,
      warrantyMonths - safeYears * 12,
    );
    return {
      currentValue,
      valueLost,
      retainedPct,
      remainingWarrantyMonths,
    };
  }, [purchasePrice, yearsOwned, depreciationRate, warrantyMonths]);

  return (
    <section id="calculator" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
            <Calculator className="h-3.5 w-3.5" />
            <span>Resale &amp; Coverage Estimator</span>
          </div>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            See what your gear is worth before upgrading
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-300 leading-relaxed">
            Estimate retained resale value and remaining warranty coverage in
            seconds in any currency.
          </p>
        </Reveal>

        <Reveal delay={0.06} className="mt-9 sm:mt-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="ownora-glass-card lg:col-span-7 p-5 sm:p-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="est-price"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Purchase Price
                  </label>
                  <input
                    id="est-price"
                    type="number"
                    min={0}
                    value={purchasePrice}
                    onChange={(e) =>
                      setPurchasePrice(Number(e.target.value) || 0)
                    }
                    className="w-full h-11 rounded-xl bg-white/[0.06] border border-white/15 px-3.5 text-sm font-semibold text-white focus:bg-white/[0.1] focus:border-sky-400 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="est-currency"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Currency
                  </label>
                  <CurrencySelect
                    id="est-currency"
                    value={currency}
                    onChange={setCurrency}
                    className="w-full h-11 rounded-xl px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="est-years"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Years Owned ({yearsOwned} yr{yearsOwned === 1 ? '' : 's'})
                  </label>
                  <input
                    id="est-years"
                    type="range"
                    min={0}
                    max={10}
                    value={yearsOwned}
                    onChange={(e) => setYearsOwned(Number(e.target.value))}
                    className="w-full accent-sky-400 mt-2.5 cursor-pointer"
                  />
                </div>

                <div>
                  <label
                    htmlFor="est-warranty"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Warranty Term
                  </label>
                  <select
                    id="est-warranty"
                    value={warrantyMonths}
                    onChange={(e) => setWarrantyMonths(Number(e.target.value))}
                    className="w-full h-11 rounded-xl bg-[#0D1526] border border-white/15 px-3.5 text-sm font-semibold text-white focus:border-sky-400 focus:outline-none transition-colors"
                  >
                    <option value={12}>12 Months</option>
                    <option value={24}>24 Months</option>
                    <option value={36}>36 Months</option>
                    <option value={60}>60 Months</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                  <label htmlFor="est-rate">Annual Depreciation</label>
                  <span className="text-sky-400 font-bold tabular-nums">
                    {depreciationRate}% / yr
                  </span>
                </div>
                <input
                  id="est-rate"
                  type="range"
                  min={5}
                  max={40}
                  step={5}
                  value={depreciationRate}
                  onChange={(e) => setDepreciationRate(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3.5">
              <GsapTiltCard maxTilt={5} className="p-0 border-0">
                <div className="rounded-2xl ownora-gradient-flow text-white p-5 sm:p-6">
                  <div className="flex items-center justify-between text-xs text-white/90">
                    <span className="font-semibold">Estimated Resale</span>
                    <span className="rounded-lg bg-white/20 px-2.5 py-0.5 font-bold text-white tabular-nums">
                      {estimate.retainedPct}% retained
                    </span>
                  </div>
                  <p className="text-[clamp(1.75rem,3.4vw,2.2rem)] font-extrabold mt-2 tabular-nums">
                    {formatInCurrency(estimate.currentValue, currency)}
                  </p>
                </div>
              </GsapTiltCard>

              <div className="grid grid-cols-2 gap-3.5">
                <GsapTiltCard maxTilt={6} className="p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Depreciated
                  </p>
                  <p className="text-base sm:text-lg font-bold text-white mt-1 tabular-nums truncate">
                    {formatInCurrency(estimate.valueLost, currency)}
                  </p>
                </GsapTiltCard>
                <GsapTiltCard maxTilt={6} className="p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Warranty Left
                  </p>
                  <p
                    className={`text-base sm:text-lg font-bold mt-1 tabular-nums ${estimate.remainingWarrantyMonths > 0
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                      }`}
                  >
                    {estimate.remainingWarrantyMonths > 0
                      ? `${estimate.remainingWarrantyMonths} Mos`
                      : 'Expired'}
                  </p>
                </GsapTiltCard>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
