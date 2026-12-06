import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  BookOpen,
  Calculator,
  CalendarClock,
  Check,
  FileCheck2,
  Gift,
  Globe2,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useToast } from '../../components/Toast';
import { formatMoney } from '../../lib/format';
import { scrollToLandingSection } from '../../lib/scroll';

type SupportedCurrency = 'USD' | 'EUR' | 'GBP' | 'BDT';

const FEATURE_ITEMS = [
  {
    tag: 'Purchases Vault',
    icon: FileCheck2,
    title: 'Purchases & Receipts Vault',
    desc: 'Log store details, SKU, serial numbers, discounts, taxes, and attach clean invoice PDFs or receipt photos.',
    color: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  {
    tag: 'Valuation Timeline',
    icon: TrendingUp,
    title: 'Asset Value & Depreciation',
    desc: 'Convert purchases into tracked assets, update estimated resale value, and inspect valuation trends over time.',
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    tag: 'Smart Alerts',
    icon: BellRing,
    title: 'Warranty & Return Reminders',
    desc: 'Receive timely push alerts before manufacturer warranty expirations, service checkups, or return cutoffs.',
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    tag: 'Multi-Currency',
    icon: Globe2,
    title: '4 Global Currencies',
    desc: 'Track purchases, warranties, and asset portfolio totals seamlessly across USD, EUR, GBP, and BDT.',
    color: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  },
  {
    tag: 'Global Catalogs',
    icon: Layers,
    title: 'Categories, Brands & VAT',
    desc: 'Organize electronics, appliances, and gear using structured categories, verified brands, and VAT presets.',
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    tag: 'Growth & Rewards',
    icon: Gift,
    title: 'Referrals & Pro Unlocks',
    desc: 'Invite friends with your personal referral code and earn bonus Pro days whenever milestones are reached.',
    color: 'bg-purple-50 text-purple-600 border-purple-100',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: FileCheck2,
    title: 'Add Purchase or Asset',
    body: 'Record product details, serial number, store name, price breakdown, and upload the receipt PDF or photo in seconds.',
    bullet: 'Supports SKU, taxes, discounts & attachments',
  },
  {
    step: '02',
    icon: TrendingUp,
    title: 'Track Value & Coverage',
    body: 'Monitor depreciation history on high-value gear and keep active warranties organized by coverage status.',
    bullet: 'Real-time portfolio across 4 currencies',
  },
  {
    step: '03',
    icon: CalendarClock,
    title: 'Act Before Expiry',
    body: 'Receive proactive alerts ahead of return deadlines or warranty expiry dates and retrieve receipts instantly.',
    bullet: 'Never miss a claim or return window',
  },
];

const GUIDE_ARTICLES = [
  {
    id: 'receipts',
    tag: 'Receipts Playbook',
    readTime: '3 min read',
    title: 'Build a Fade-Proof Digital Receipt Vault',
    desc: 'Why thermal paper receipts disappear within months and which key fields to capture right at checkout.',
    body: 'Paper store receipts lose legibility quickly from heat and friction, often right when a hardware claim is needed. Recording purchase date, seller name, serial number, and a PDF/photo copy inside Ownora gives you permanent, searchable proof of ownership.',
    checklist: [
      'Snap or attach the full invoice PDF before discarding packaging',
      'Always log the device serial number & SKU for manufacturer support',
      'Include tax, discount, and shipping breakdown for insurance records',
      'Tag purchases by Category & Brand for instant filtering later',
    ],
  },
  {
    id: 'valuation',
    tag: 'Valuation Strategy',
    readTime: '4 min read',
    title: 'Time Your Tech Upgrades Using Depreciation',
    desc: 'Learn how tracking annual resale estimates helps you sell or trade in devices at peak value.',
    body: 'High-value laptops, cameras, and phones depreciate fastest in years one and three. Tracking estimated resale value alongside original purchase price lets you spot the best upgrade window before next-generation releases drop market value.',
    checklist: [
      'Convert major purchases into tracked assets with baseline value',
      'Update resale estimates every 6–12 months to build a timeline',
      'Log servicing or accessory upgrades that preserve resale appeal',
      'Review multi-currency portfolio totals in USD, EUR, GBP, or BDT',
    ],
  },
  {
    id: 'warranties',
    tag: 'Warranty Protection',
    readTime: '3 min read',
    title: '5 Return & Warranty Mistakes Costing You Money',
    desc: 'Simple reminder habits to catch 14-day return windows and multi-year manufacturer coverage early.',
    body: 'Most consumers miss out on free repairs or replacements simply because return windows expire unnoticed or proof of purchase is scattered across email threads. Proactive countdown reminders eliminate last-minute guesswork.',
    checklist: [
      'Set return-window cutoffs on day one for online & retail deliveries',
      'Separate retailer return periods from manufacturer warranty terms',
      'Check active warranty status 30 days before expiry for final inspections',
      'Keep serial numbers and receipt attachments linked in one entry',
    ],
  },
];

export function LandingPage() {
  const { hash } = useLocation();
  const toast = useToast();

  const [guideMode, setGuideMode] = useState<'articles' | 'estimator'>('articles');
  const [selectedGuideId, setSelectedGuideId] = useState<string>('receipts');
  const [purchasePrice, setPurchasePrice] = useState<number>(1500);
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [yearsOwned, setYearsOwned] = useState<number>(2);
  const [depreciationRate, setDepreciationRate] = useState<number>(15);
  const [warrantyMonths, setWarrantyMonths] = useState<number>(24);

  useEffect(() => {
    if (hash) {
      const target = hash.slice(1);
      requestAnimationFrame(() => scrollToLandingSection(target, true));
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [hash]);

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
    const remainingWarrantyMonths = Math.max(0, warrantyMonths - safeYears * 12);
    return { currentValue, valueLost, remainingWarrantyMonths };
  }, [purchasePrice, yearsOwned, depreciationRate, warrantyMonths]);

  const handleInPageJump = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    e.preventDefault();
    window.history.replaceState(null, '', `/#${sectionId}`);
    scrollToLandingSection(sectionId, true);
  };

  const handleStoreClick = (platform: 'Google Play' | 'App Store') => {
    toast.info(`Ownora ${platform} release link will be available shortly.`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <PublicNavbar />

      {/* Home / Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-28 bg-slate-50/70"
      >
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:36px_36px]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(17,181,227,0.11),transparent_50%)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50/95 border border-blue-200/80 px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
              <span>Purchases, Asset Valuation, Warranties &amp; Rewards</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-slate-950 leading-[1.08]">
              Every Purchase, Asset &amp; Warranty in{' '}
              <span className="bg-gradient-to-r from-[#0162FD] via-[#11B5E3] to-[#22D6BB] bg-clip-text text-transparent">
                One Vault
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Ownora turns scattered receipts into an organized ownership
              portfolio. Track depreciation, store invoice PDFs, catch warranty
              &amp; return deadlines early, and manage assets across currencies.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#download"
                onClick={(e) => handleInPageJump(e, 'download')}
                className="inline-flex items-center gap-2.5 rounded-xl ownora-blue-gradient px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 transition-all"
              >
                <Smartphone className="h-4 w-4" />
                <span>Download Ownora App</span>
              </a>
              <a
                href="#workflow"
                onClick={(e) => handleInPageJump(e, 'workflow')}
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-6 py-3.5 text-sm font-bold text-slate-800 hover:border-blue-300 hover:text-blue-600 transition-colors shadow-xs"
              >
                <span>See How It Works</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-6 max-w-md border-t border-slate-200/80">
              <div>
                <p className="text-2xl font-extrabold text-slate-950">
                  4 Currencies
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  USD, EUR, GBP &amp; BDT
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-950">
                  Smart Alerts
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Warranty &amp; return windows
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-950">
                  Cloud Vault
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  PDF &amp; image receipts
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Portfolio Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2.25rem] bg-gradient-to-tr from-blue-600/25 via-cyan-400/15 to-emerald-400/20 blur-2xl -z-10" />
              <div className="relative rounded-[28px] bg-slate-950 p-5 sm:p-6 shadow-2xl ring-1 ring-white/15">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800/90">
                  <div className="flex items-center gap-3">
                    <img
                      src="/ownora-logo.png"
                      alt="Ownora App"
                      className="h-9 w-9 rounded-xl bg-white p-1 object-contain"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        Ownora Portfolio Vault
                      </p>
                      <p className="text-xs text-slate-400">
                        Real-time valuation &amp; warranty protection
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Sync
                  </span>
                </div>

                <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#ECF7FD] to-[#D8E4F8] p-5 text-slate-900">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Total Assets Value
                      </p>
                      <p className="text-3xl font-black mt-1 tracking-tight text-slate-950">
                        $14,850.00
                      </p>
                      <p className="text-xs font-semibold text-emerald-700 mt-2 inline-flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5" />
                        +12.4% tracked portfolio growth
                      </p>
                    </div>
                    <div className="h-14 w-14 rounded-2xl ownora-gradient flex items-center justify-center text-white shadow-lg shadow-blue-600/25 shrink-0">
                      <Wallet className="h-7 w-7" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
                    <p className="text-xs text-slate-400">Tracked Assets</p>
                    <p className="text-xl font-extrabold text-white mt-1">
                      18 Items
                    </p>
                    <p className="text-[11px] text-emerald-400 mt-1">
                      Valuation timeline active
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
                    <p className="text-xs text-slate-400">Active Warranties</p>
                    <p className="text-xl font-extrabold text-white mt-1">
                      12 Covered
                    </p>
                    <p className="text-[11px] text-amber-400 mt-1">
                      2 expiring within 30 days
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          MacBook Pro M3 — AppleCare+
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          Coverage active • PDF invoice stored
                        </p>
                      </div>
                    </div>
                    <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 text-[11px] font-bold text-blue-300 shrink-0">
                      Protected
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                        <BellRing className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          Sony Alpha A7 IV — Return Window
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          Reminder scheduled before cutoff
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-amber-300 shrink-0">
                      5 Days Left
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section
        id="features"
        className="scroll-mt-20 py-20 bg-white border-y border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-blue-600">
                Features
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
                Everything you need from purchase to resale
              </h2>
              <p className="mt-3 text-slate-600">
                Designed around real-world ownership workflows with instant
                cloud sync, clean valuation timelines, and proactive reminders.
              </p>
            </div>
            <a
              href="#blog-guides"
              onClick={(e) => handleInPageJump(e, 'blog-guides')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 shrink-0"
            >
              <span>Read Ownership Guides</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-200 bg-slate-50/60 p-7 hover:bg-white hover:shadow-xl hover:shadow-blue-600/8 hover:-translate-y-1 hover:border-blue-300 transition-all duration-200"
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`h-11 w-11 rounded-xl border flex items-center justify-center ${item.color}`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 group-hover:text-blue-600 transition-colors">
                    {item.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="workflow" className="scroll-mt-20 py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-blue-600">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Three steps to zero lost warranties
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Turn every invoice into an organized, alert-backed record in under
              a minute.
            </p>
          </div>

          <div className="mt-12 relative grid md:grid-cols-3 gap-7">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-blue-200 via-cyan-300 to-emerald-200"
            />
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl bg-white border border-slate-200 p-7 shadow-xs hover:border-blue-300 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 px-3.5 items-center justify-center rounded-xl ownora-blue-gradient text-white font-extrabold text-xs tracking-wider shadow-md shadow-blue-600/20">
                    STEP {item.step}
                  </span>
                  <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 flex items-center justify-center">
                    <item.icon className="h-4.5 w-4.5" />
                  </div>
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {item.body}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[3]" />
                  <span>{item.bullet}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog & Guides Section (Self-contained on Landing Page) */}
      <section
        id="blog-guides"
        className="scroll-mt-20 py-20 bg-white border-t border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-blue-600">
                Blog &amp; Guides
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
                Smart Ownership Playbooks &amp; Guides
              </h2>
              <p className="mt-2.5 text-slate-600">
                Explore practical guides for organizing receipts, maximizing
                resale value, and keeping warranties protected—all right here.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setGuideMode('articles')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  guideMode === 'articles'
                    ? 'ownora-blue-gradient text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Playbooks</span>
              </button>
              <button
                type="button"
                onClick={() => setGuideMode('estimator')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  guideMode === 'estimator'
                    ? 'ownora-blue-gradient text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Value Estimator</span>
              </button>
            </div>
          </div>

          {guideMode === 'articles' ? (
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                {GUIDE_ARTICLES.map((guide) => {
                  const isSelected = guide.id === activeGuide.id;
                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => setSelectedGuideId(guide.id)}
                      className={`text-left rounded-2xl border p-6 transition-all flex flex-col justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-white border-blue-500 ring-2 ring-blue-500/15 shadow-lg shadow-blue-600/8'
                          : 'bg-slate-50/60 border-slate-200 hover:bg-white hover:border-blue-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                            {guide.tag}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {guide.readTime}
                          </span>
                        </div>

                        <h3 className="mt-4 text-lg font-extrabold text-slate-950">
                          {guide.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                          {guide.desc}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-200/70 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600">
                        <span>
                          {isSelected ? 'Currently reading' : 'Read playbook'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Playbook Reader Panel */}
              <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-9">
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-6 space-y-3">
                    <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                      {activeGuide.tag} • {activeGuide.readTime}
                    </span>
                    <h3 className="text-2xl font-black text-slate-950">
                      {activeGuide.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {activeGuide.body}
                    </p>
                  </div>

                  <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-3.5">
                      Actionable Checklist
                    </p>
                    <ul className="space-y-3">
                      {activeGuide.checklist.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <Check className="h-4 w-4 text-emerald-500 stroke-[3] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Interactive Resale & Warranty Estimator */
            <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-9">
              <div className="pb-5 mb-6 border-b border-slate-200/80">
                <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                  Interactive Tool
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                  Asset Resale Value &amp; Warranty Window Estimator
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Estimate remaining resale value and active warranty coverage
                  for high-value gear across 4 currencies.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Purchase Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={purchasePrice}
                    onChange={(e) =>
                      setPurchasePrice(Number(e.target.value) || 0)
                    }
                    className="w-full h-11 rounded-xl bg-white border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) =>
                      setCurrency(e.target.value as SupportedCurrency)
                    }
                    className="w-full h-11 rounded-xl bg-white border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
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
                    className="w-full h-11 rounded-xl bg-white border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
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
                  <span className="text-blue-600">
                    {depreciationRate}% / year
                  </span>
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
                <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center">
                  <div className="text-2xl font-black text-blue-600 mb-1">
                    {formatMoney(estimate.currentValue, currency)}
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Estimated Resale Value
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center">
                  <div className="text-2xl font-black text-slate-900 mb-1">
                    {formatMoney(estimate.valueLost, currency)}
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Cumulative Depreciation
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center">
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
          )}
        </div>
      </section>

      {/* Download Section */}
      <section
        id="download"
        className="scroll-mt-20 relative overflow-hidden py-20 bg-slate-950 text-white"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(1,98,253,0.28),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(17,181,227,0.18),transparent_48%)] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 border border-blue-400/30 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-300">
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile App • Android &amp; iOS</span>
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.12]">
              Carry Your Purchase &amp; Warranty Vault Everywhere
            </h2>

            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              Snap receipts at checkout, inspect active warranties from anywhere,
              and receive instant alerts before return or service windows expire.
            </p>

            <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-slate-300">
              {[
                'Instant PDF & Photo Receipts',
                'Proactive Expiry Reminders',
                'Multi-Currency Portfolio Sync',
              ].map((point) => (
                <div key={point} className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400 stroke-[3]" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleStoreClick('Google Play')}
                className="inline-flex items-center gap-3.5 rounded-2xl bg-slate-900 border border-slate-700 px-5 py-3 text-left text-white shadow-lg hover:border-blue-500 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <svg
                  className="h-7 w-7 shrink-0"
                  viewBox="0 0 512 512"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fill="#4285F4"
                    d="M48.7 18.5c-4.8 5.2-7.7 13-7.7 23v429c0 10 2.9 17.8 7.7 23l2.4 2.4L275 272v-5.8L51.1 16.1l-2.4 2.4z"
                  />
                  <path
                    fill="#FFBA00"
                    d="M350.8 347.8l-75.8-75.8V266l75.8-75.8 1.8 1 89.8 51.1c25.7 14.6 25.7 38.5 0 53.1l-89.8 51.1-1.8 1.4z"
                  />
                  <path
                    fill="#00E676"
                    d="M275 266.2L51.1 490.1c8.4 8.9 22.3 9.9 37.9 1.1l263.6-149.8-77.6-75.2z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M275 266.2l77.6-75.2L89 41.2c-15.6-8.9-29.5-7.8-37.9 1.1L275 266.2z"
                  />
                </svg>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Get it on
                  </span>
                  <span className="block text-sm font-extrabold text-white">
                    Google Play
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleStoreClick('App Store')}
                className="inline-flex items-center gap-3.5 rounded-2xl bg-slate-900 border border-slate-700 px-5 py-3 text-left text-white shadow-lg hover:border-blue-500 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <svg
                  className="h-7 w-7 shrink-0 fill-white"
                  viewBox="0 0 384 512"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                </svg>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Download on the
                  </span>
                  <span className="block text-sm font-extrabold text-white">
                    App Store
                  </span>
                </div>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Mobile Sync Overview
                  </p>
                  <p className="text-lg font-extrabold text-white mt-0.5">
                    Ownora Companion App
                  </p>
                </div>
                <span className="rounded-xl bg-blue-600/20 border border-blue-500/30 px-3 py-1 text-xs font-bold text-blue-300">
                  Free Start
                </span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    label: 'Receipt Capture & Cloud Vault',
                    detail: 'Attach PDFs or camera photos right after checkout',
                  },
                  {
                    label: 'Automated Warranty Countdowns',
                    detail: 'Alerts 30 days, 7 days & on expiry day',
                  },
                  {
                    label: 'Asset Valuation & Resale History',
                    detail: 'Monitor depreciation and total net worth of gear',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-4 flex items-start gap-3"
                  >
                    <div className="h-6 w-6 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{row.label}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {row.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
