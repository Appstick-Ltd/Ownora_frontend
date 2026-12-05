import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { formatMoney } from '../../lib/format';

type SupportedCurrency = 'USD' | 'EUR' | 'GBP' | 'BDT';

const GUIDE_CARDS = [
  {
    tag: 'RECEIPTS & INVOICES',
    title: 'How to Build a Searchable Receipt Vault',
    desc: 'Capture store names, SKU, serial numbers, taxes, and discounts alongside PDF or image invoices so warranty claims never stall over faded paper.',
  },
  {
    tag: 'VALUATION TIMELINE',
    title: 'Tracking Asset Value & Depreciation',
    desc: 'Log estimated resale values on laptops, phones, cameras, and home appliances to understand true cost-of-ownership before upgrading.',
  },
  {
    tag: 'WARRANTY & RETURNS',
    title: 'Catching Expiry & Return Deadlines Early',
    desc: 'Configure proactive reminders ahead of manufacturer warranty expirations, service checkups, and retail return windows.',
  },
  {
    tag: 'MULTI-CURRENCY & REWARDS',
    title: 'Managing Purchases Across Global Currencies',
    desc: 'Keep international and local purchases unified across USD, EUR, GBP, and BDT while unlocking bonus Pro days through referral milestones.',
  },
];

const OWNERSHIP_HABITS = [
  {
    title: 'Digital Vault vs. Thermal Paper',
    desc: 'Paper store receipts fade within months; attaching a crisp PDF or photo in Ownora preserves serial numbers and proof of purchase permanently.',
  },
  {
    title: 'Track Serial Numbers on Day One',
    desc: 'Recording device serials and seller details right at checkout speeds up warranty support, insurance documentation, and resale verification.',
  },
  {
    title: 'Use Valuation History for Smarter Upgrades',
    desc: 'Reviewing annual depreciation helps you spot the ideal resale window while your hardware still holds strong market value.',
  },
  {
    title: 'Act Before Return Windows Close',
    desc: 'Automated alerts notify you ahead of 7-day, 14-day, or 30-day return deadlines so defective or mismatched items never go unnoticed.',
  },
];

const GUIDE_FAQS = [
  {
    q: 'What types of purchases should I store in Ownora?',
    a: 'Ownora works best for electronics, appliances, furniture, tools, bikes, cameras, and any purchase with a receipt, serial number, return window, or warranty.',
  },
  {
    q: 'How does asset valuation differ from a regular expense tracker?',
    a: 'Instead of treating high-value gear as gone cash, Ownora converts purchases into tracked assets with resale estimates and historical valuation snapshots.',
  },
  {
    q: 'Which currencies are supported across Ownora?',
    a: 'You can track purchases, warranties, and asset totals seamlessly across USD, EUR, GBP, and BDT.',
  },
  {
    q: 'How do warranty and return reminders work?',
    a: 'Once you log purchase, return-by, and warranty end dates, Ownora highlights upcoming deadlines and sends timely push alerts before coverage ends.',
  },
];

export function GuidesPage() {
  const [purchasePrice, setPurchasePrice] = useState<number>(1500);
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [yearsOwned, setYearsOwned] = useState<number>(2);
  const [depreciationRate, setDepreciationRate] = useState<number>(15);
  const [warrantyMonths, setWarrantyMonths] = useState<number>(24);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const estimate = useMemo(() => {
    const safePrice = Math.max(0, Number.isFinite(purchasePrice) ? purchasePrice : 0);
    const safeYears = Math.max(0, Math.min(15, yearsOwned));
    const safeRate = Math.max(0, Math.min(50, depreciationRate)) / 100;
    const retainedFactor = Math.pow(1 - safeRate, safeYears);
    const currentValue = Math.round(safePrice * retainedFactor * 100) / 100;
    const valueLost = Math.max(0, Math.round((safePrice - currentValue) * 100) / 100);
    const remainingWarrantyMonths = Math.max(0, warrantyMonths - safeYears * 12);
    return { currentValue, valueLost, remainingWarrantyMonths };
  }, [purchasePrice, yearsOwned, depreciationRate, warrantyMonths]);

  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-x-hidden flex flex-col">
      {/* Ambient Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(1,98,253,0.08)_0%,rgba(17,181,227,0.03)_50%,transparent_70%)] blur-3xl" />
        <div className="absolute top-[42%] -right-36 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(17,181,227,0.06)_0%,transparent_70%)] blur-3xl" />
      </div>

      <PublicNavbar />

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="pt-14 pb-12 sm:pt-20 sm:pb-14 text-center">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 mb-5">
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Home
              </Link>
              <span>/</span>
              <span>Knowledge Hub</span>
              <span>/</span>
              <span className="font-bold text-blue-600">Blog &amp; Guides</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200/80 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 mb-5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>OWNERSHIP BLOG &amp; GUIDES</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.14] max-w-4xl mx-auto mb-5">
              Smart Guides &amp;{' '}
              <span className="bg-gradient-to-r from-[#0162FD] via-[#11B5E3] to-[#22D6BB] bg-clip-text text-transparent">
                Ownership Resources
              </span>
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto mb-7">
              Practical playbooks for organizing purchase receipts, estimating
              asset depreciation, protecting warranty coverage, and managing
              multi-currency gear with Ownora.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-700">
              {[
                'Receipt & PDF Best Practices',
                'Valuation & Resale Insights',
                'Warranty Coverage Playbooks',
              ].map((tag) => (
                <div key={tag} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-500 stroke-[3]" />
                  <span>{tag}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Asset Depreciation & Warranty Estimator */}
        <section className="pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[28px] bg-white border border-slate-200 p-7 sm:p-11 shadow-[0_15px_40px_-10px_rgba(15,23,42,0.06)]">
              <div className="pb-6 mb-7 border-b border-slate-100">
                <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200/70 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                  INTERACTIVE OWNERSHIP CALCULATOR
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                  Asset Resale Value &amp; Warranty Window Estimator
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Test how Ownora tracks depreciation and remaining coverage on
                  high-value purchases over time.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Purchase Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(Number(e.target.value) || 0)}
                    className="w-full h-11 rounded-xl bg-slate-50 border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                    className="w-full h-11 rounded-xl bg-slate-50 border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="BDT">BDT (৳)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Years Owned ({yearsOwned} yr{yearsOwned === 1 ? '' : 's'})
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={yearsOwned}
                    onChange={(e) => setYearsOwned(Number(e.target.value))}
                    className="w-full accent-blue-600 mt-2.5 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Warranty Term ({warrantyMonths} mos)
                  </label>
                  <select
                    value={warrantyMonths}
                    onChange={(e) => setWarrantyMonths(Number(e.target.value))}
                    className="w-full h-11 rounded-xl bg-slate-50 border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  >
                    <option value={12}>12 Months</option>
                    <option value={24}>24 Months</option>
                    <option value={36}>36 Months</option>
                    <option value={60}>60 Months</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>Estimated Annual Depreciation Rate</span>
                  <span className="text-blue-600">{depreciationRate}% / year</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={40}
                  step={5}
                  value={depreciationRate}
                  onChange={(e) => setDepreciationRate(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center">
                  <div className="text-2xl font-black text-blue-600 mb-1">
                    {formatMoney(estimate.currentValue, currency)}
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Estimated Resale Value
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center">
                  <div className="text-2xl font-black text-slate-900 mb-1">
                    {formatMoney(estimate.valueLost, currency)}
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Cumulative Depreciation
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center">
                  <div
                    className={`text-2xl font-black mb-1 ${
                      estimate.remainingWarrantyMonths > 0
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {estimate.remainingWarrantyMonths > 0
                      ? `${estimate.remainingWarrantyMonths} Mos Left`
                      : 'Expired'}
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Warranty Coverage Status
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Deep-Dive Guides Grid */}
        <section className="py-16 bg-slate-50 border-y border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-blue-600 mb-2">
                PRACTICAL PLAYBOOKS
              </p>
              <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-3">
                Everything You Need to Master Your Vault
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Step-by-step guidance designed around real purchase habits,
                warranty claims, and asset resale workflows.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {GUIDE_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white border border-slate-200 p-7 shadow-xs hover:border-blue-400 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/8 transition-all duration-200 flex flex-col gap-2.5"
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                    {card.tag}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Smart Habits Box */}
        <section className="py-16 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[28px] bg-white border border-slate-200 p-7 sm:p-11 shadow-[0_15px_40px_-10px_rgba(15,23,42,0.05)]">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-600 mb-3">
                <Info className="h-3.5 w-3.5" />
                <span>Smart Ownership Habits</span>
              </div>

              <h2 className="text-2xl sm:text-[26px] font-extrabold text-slate-950 mb-3">
                Why Organized Records Pay for Themselves
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl mb-8">
                Lost paper invoices, forgotten return cutoffs, and unmonitored
                warranties quietly cost households hundreds each year. Building a
                clean digital record takes seconds at purchase time.
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                {OWNERSHIP_HABITS.map((item, idx) => (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="h-7 w-7 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-950 mb-1">
                        {item.title}
                      </h3>
                      <p className="text-[13px] text-slate-500 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="py-16 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-11">
              <p className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-blue-600 mb-2">
                Commonly Asked Questions
              </p>
              <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-3">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Quick answers about tracking purchases, assets, currencies, and
                warranty coverage in Ownora.
              </p>
            </div>

            <div className="space-y-3.5">
              {GUIDE_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className={`rounded-2xl bg-white border transition-all overflow-hidden ${
                      isOpen
                        ? 'border-blue-500 shadow-md shadow-blue-600/8'
                        : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left text-[15px] font-bold text-slate-950 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                        }`}
                      />
                    </button>

                    {isOpen ? (
                      <div className="px-6 pb-5 pt-3.5 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {faq.a}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Related Links */}
        <section className="py-14 bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-lg font-extrabold text-slate-950 mb-5">
              Explore More Resources
            </h3>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                {
                  title: 'Core Platform Features',
                  to: '/#features',
                  desc: 'Inspect purchases, asset valuation timelines, push alerts, and multi-currency tracking.',
                },
                {
                  title: 'Privacy Policy',
                  to: '/privacy-policy',
                  desc: 'Understand how Ownora secures receipts, personal inventory, and account credentials.',
                },
                {
                  title: 'Download Ownora App',
                  to: '/#download',
                  desc: 'Get started on Android and iOS to keep your receipts and warranties in one place.',
                },
              ].map((rel) => (
                <Link
                  key={rel.to}
                  to={rel.to}
                  className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-xs hover:border-blue-500 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/10 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-950 group-hover:text-blue-600 transition-colors mb-2">
                      <span>{rel.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {rel.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-14 sm:py-18 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[28px] ownora-blue-gradient px-6 py-12 sm:px-12 text-center text-white shadow-2xl shadow-blue-600/25">
              <div className="h-13 w-13 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-6.5 w-6.5 text-white" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2.5">
                Start Organizing Your Purchases Today.
              </h2>
              <p className="text-sm sm:text-[15px] text-white/90 max-w-xl mx-auto mb-7 leading-relaxed">
                Log every receipt, follow real-time asset value, and stay ahead
                of warranty deadlines with the Ownora app.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/#download"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-slate-900 transition-colors shadow-lg"
                >
                  <span>Download Ownora</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/#features"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-6 py-3 text-sm font-bold text-white hover:bg-white/25 transition-colors"
                >
                  <span>Explore Features</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
