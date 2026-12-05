import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Check,
  Crown,
  FileCheck2,
  Layers,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { adminApi } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { formatMoney } from '../../lib/format';
import type { SubscriptionPlanItem } from '../../lib/types';

const FALLBACK_PLANS: SubscriptionPlanItem[] = [
  {
    id: 'free',
    name: 'Starter Free',
    slug: 'free',
    description: 'Essential purchase & warranty tracking for everyday items.',
    price: 0,
    currency: 'USD',
    billingCycle: 'free',
    durationDays: 0,
    trialDays: 0,
    features: [
      'Up to 15 purchases & assets',
      'Warranty expiry reminders',
      'Receipt attachment preview',
      'Multi-currency display (USD, EUR, GBP, BDT)',
    ],
    maxAssets: 15,
    isPopular: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'monthly',
    name: 'Ownora Pro Monthly',
    slug: 'premium-monthly',
    description: 'Complete asset valuation & unlimited warranty vault.',
    price: 5.99,
    currency: 'USD',
    billingCycle: 'monthly',
    durationDays: 30,
    trialDays: 7,
    features: [
      'Unlimited purchases & tracked assets',
      '7-day free trial included',
      'Depreciation & valuation history timeline',
      'Priority PDF & invoice cloud vault',
    ],
    maxAssets: null,
    isPopular: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'yearly',
    name: 'Ownora Pro Yearly',
    slug: 'premium-yearly',
    description: 'Best value for power collectors and households.',
    price: 49.99,
    currency: 'USD',
    billingCycle: 'yearly',
    durationDays: 365,
    trialDays: 14,
    features: [
      'Everything in Pro Monthly',
      'Save 30% vs monthly billing',
      'Custom Categories, Brands & VAT presets',
      'Dedicated priority support',
    ],
    maxAssets: null,
    isPopular: false,
    isActive: true,
    sortOrder: 3,
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>(FALLBACK_PLANS);

  useEffect(() => {
    let mounted = true;
    adminApi.tryFetchPublicPlansWithSession().then((livePlans) => {
      if (mounted && livePlans && livePlans.length > 0) {
        setPlans(
          livePlans
            .filter((p) => p.isActive)
            .sort((a, b) => a.sortOrder - b.sortOrder),
        );
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <BrandLogo to="/" subtitle="Smart Ownership Vault" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-blue-600 transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-blue-600 transition-colors">
              Pro Plans
            </a>
            <Link to="/privacy" className="hover:text-blue-600 transition-colors">
              Privacy & Terms
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to={isAuthenticated ? '/admin/dashboard' : '/admin/login'}
              className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 hover:opacity-95 transition-opacity"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{isAuthenticated ? 'Admin Dashboard' : 'Admin Portal'}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(17,181,227,0.10),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50/90 border border-blue-200/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
              <span>Purchases, Assets Valuation, Warranties &amp; Rewards</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-950 leading-[1.08]">
              Every Purchase, Asset &amp; Warranty in{' '}
              <span className="bg-gradient-to-r from-[#0162FD] via-[#11B5E3] to-[#22D6BB] bg-clip-text text-transparent">
                One Vault
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Ownora turns scattered receipts into a live portfolio. Track
              depreciation, store invoice PDFs, catch warranty &amp; return
              deadlines before they expire, and manage everything across
              currencies.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/15"
              >
                <Smartphone className="h-4 w-4 text-cyan-400" />
                <span>Explore Pro Plans</span>
              </a>
              <Link
                to={isAuthenticated ? '/admin/dashboard' : '/admin/login'}
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-6 py-3.5 text-sm font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-700 transition-colors"
              >
                <span>
                  {isAuthenticated ? 'Open Admin Console' : 'Admin Sign In'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="pt-2 grid grid-cols-3 gap-6 max-w-md border-t border-slate-200/80">
              <div>
                <p className="text-2xl font-bold text-slate-950">4 Currencies</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  USD, EUR, GBP &amp; BDT
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-950">Smart Alerts</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Warranty &amp; return windows
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-950">Cloud Vault</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  PDF &amp; image receipts
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Dashboard Preview Card (mirrors Ownora Mobile UI) */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="absolute -inset-2 rounded-[2rem] bg-gradient-to-tr from-blue-600/20 via-cyan-400/15 to-emerald-400/20 blur-2xl -z-10" />
              <div className="relative rounded-3xl bg-slate-950 p-4 sm:p-6 shadow-2xl ring-1 ring-white/10">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src="/ownora-logo.png"
                    alt="Ownora App"
                    className="h-9 w-9 rounded-lg bg-white p-1 object-contain"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Ownora Dashboard
                    </p>
                    <p className="text-xs text-slate-400">
                      Real-time portfolio &amp; protection snapshot
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                  Live Sync
                </span>
              </div>

              <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#ECF7FD] to-[#D8E4F8] p-5 text-slate-900">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-600">
                      Total Assets Value
                    </p>
                    <p className="text-3xl font-extrabold mt-1 tracking-tight text-slate-950">
                      $14,850.00
                    </p>
                    <p className="text-xs font-semibold text-emerald-600 mt-2 inline-flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      +12.4% vs last 6 months
                    </p>
                  </div>
                  <div className="h-14 w-14 rounded-2xl ownora-gradient flex items-center justify-center text-white shadow-lg shadow-blue-600/25">
                    <Wallet className="h-7 w-7" />
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                  <p className="text-xs text-slate-400">Tracked Assets</p>
                  <p className="text-xl font-bold text-white mt-1">18 Items</p>
                  <p className="text-[11px] text-emerald-400 mt-1">
                    Valuation timeline active
                  </p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                  <p className="text-xs text-slate-400">Active Warranties</p>
                  <p className="text-xl font-bold text-white mt-1">12 Covered</p>
                  <p className="text-[11px] text-amber-400 mt-1">
                    2 expiring within 30 days
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      MacBook Pro M3 — AppleCare+
                    </p>
                    <p className="text-xs text-slate-400">
                      Coverage active • Warranty receipt attached
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-400">
                  Protected
                </span>
              </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Built For Smart Owners
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Everything you need from purchase to resale
            </h2>
            <p className="mt-3 text-slate-600">
              Designed alongside the Ownora mobile app and backed by centralized
              cloud records.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: FileCheck2,
                title: 'Purchases & Receipts Vault',
                desc: 'Log store details, SKU, serial numbers, discounts, taxes, and attach invoice PDFs or photos.',
                color: 'bg-blue-50 text-blue-600',
              },
              {
                icon: TrendingUp,
                title: 'Asset Value & Depreciation',
                desc: 'Convert purchases into tracked assets, update estimated resale value, and inspect valuation history.',
                color: 'bg-emerald-50 text-emerald-600',
              },
              {
                icon: BellRing,
                title: 'Real-Time Push Alerts',
                desc: 'Receive instant FCM reminders before warranty expiry dates, service schedules, or return deadlines.',
                color: 'bg-amber-50 text-amber-600',
              },
              {
                icon: Layers,
                title: 'Catalogs & Referral Rewards',
                desc: 'Organize with global Categories, Brands, and VAT presets, and invite friends to unlock Pro days.',
                color: 'bg-purple-50 text-purple-600',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 hover:bg-white hover:shadow-xl hover:-translate-y-0.5 hover:border-blue-200/80 transition-all duration-200"
              >
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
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

      {/* Workflow Section */}
      <section id="workflow" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-950">
              Three steps to zero lost warranties
            </h2>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Add Purchase or Asset',
                body: 'Record your product, serial number, seller, price breakdown, and upload the receipt PDF or image.',
              },
              {
                step: '02',
                title: 'Track Valuation & Coverage',
                body: 'Monitor depreciation history on high-value gear and keep warranty dates organized by status.',
              },
              {
                step: '03',
                title: 'Act Before Expiry',
                body: 'Review upcoming expiry and return deadline reminders on Home and download receipts whenever needed.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-slate-200 p-7 shadow-xs"
              >
                <span className="inline-flex h-9 px-3 items-center justify-center rounded-lg bg-blue-50 text-blue-700 font-bold text-sm">
                  Step {item.step}
                </span>
                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pro Plans Section */}
      <section id="pricing" className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Flexible Plans
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-950">
              Start free, upgrade when you need unlimited scale
            </h2>
            <p className="mt-3 text-slate-600 text-sm">
              Plans are dynamically configurable from the Ownora Admin Console.
            </p>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => (
              <div
                key={plan.id || plan.slug}
                className={`rounded-3xl p-7 flex flex-col justify-between border transition-all duration-200 ${
                  plan.isPopular
                    ? 'bg-slate-950 text-white border-blue-500/80 shadow-2xl shadow-blue-900/20 lg:-translate-y-1.5'
                    : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-white hover:shadow-lg'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <Crown
                        className={`h-5 w-5 ${
                          plan.isPopular ? 'text-cyan-400' : 'text-blue-600'
                        }`}
                      />
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                    </div>
                    {plan.isPopular ? (
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Most Popular
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold tracking-tight">
                      {plan.price <= 0
                        ? 'Free'
                        : formatMoney(plan.price, plan.currency)}
                    </span>
                    {plan.price > 0 ? (
                      <span
                        className={`text-sm ${
                          plan.isPopular ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        /{plan.billingCycle}
                      </span>
                    ) : null}
                  </div>

                  {plan.trialDays > 0 ? (
                    <p
                      className={`mt-2 text-xs font-semibold ${
                        plan.isPopular ? 'text-cyan-300' : 'text-blue-600'
                      }`}
                    >
                      Includes {plan.trialDays}-day free trial
                    </p>
                  ) : null}

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      plan.isPopular ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {plan.description}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            plan.isPopular ? 'text-cyan-400' : 'text-emerald-600'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-current/10">
                  <Link
                    to={isAuthenticated ? '/admin/plans' : '/admin/login'}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                      plan.isPopular
                        ? 'ownora-blue-gradient text-white hover:opacity-95'
                        : 'bg-white border border-slate-200 text-slate-900 hover:border-blue-300'
                    }`}
                  >
                    <span>
                      {isAuthenticated
                        ? 'Manage Plan in Admin'
                        : 'Get Started on Ownora App'}
                    </span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <BrandLogo to="/" subtitle="Purchase & Asset Tracking" dark />

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link to="/license" className="hover:text-white transition-colors">
              Software License
            </Link>
            <Link
              to="/admin/login"
              className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            >
              Admin Console →
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-900 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
          <span>© 2026 Ownora. All rights reserved.</span>
          <span>Web Landing &amp; Admin Portal</span>
        </div>
      </footer>
    </div>
  );
}
