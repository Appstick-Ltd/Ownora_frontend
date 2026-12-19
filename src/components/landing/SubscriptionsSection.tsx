'use client';

import { useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Box, Boxes, Check, ChevronDown, Layers } from 'lucide-react';
import { formatMoney } from '../../lib/format';
import type { SubscriptionPlanItem } from '../../lib/types';
import { Reveal, SectionTag, Stagger, StaggerChild, TwoTone } from './tx/TxKit';

function cycleLabel(plan: SubscriptionPlanItem): string {
  if (plan.price <= 0 || plan.billingCycle === 'free') return 'Free forever';
  if (plan.billingCycle === 'yearly') return '/ Year';
  if (plan.billingCycle === 'half_yearly') return '/ 6 Months';
  if (plan.billingCycle === 'quarterly') return '/ 3 Months';
  if (plan.billingCycle === 'lifetime') return 'One-time';
  return '/ Month';
}

const DAYS: Record<string, number> = { monthly: 30, quarterly: 90, half_yearly: 180, yearly: 365 };

function savings(plan: SubscriptionPlanItem, plans: SubscriptionPlanItem[]): number {
  const days = DAYS[plan.billingCycle];
  if (!days || days <= 30 || plan.price <= 0) return 0;
  const monthly = plans.find((p) => p.billingCycle === 'monthly' && p.price > 0);
  if (!monthly) return 0;
  const pct = Math.round((1 - plan.price / (days / 30) / monthly.price) * 100);
  return pct > 0 ? pct : 0;
}

const ICONS = [Box, Layers, Boxes];
const VISIBLE = 4;

function PlanCard({
  plan,
  plans,
  index,
  onSectionJump,
}: {
  plan: SubscriptionPlanItem;
  plans: SubscriptionPlanItem[];
  index: number;
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const Icon = ICONS[index % ICONS.length];
  const save = savings(plan, plans);
  const shown = open ? plan.features : plan.features.slice(0, VISIBLE);
  const popular = plan.isPopular;

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`flex h-full flex-col rounded-[32px] border p-3 ${
        popular ? 'border-[#cfe0fb] bg-[#f3f8ff] shadow-[0_30px_50px_-30px_rgba(37,99,235,.5)]' : 'border-slate-100 bg-[#f8f9fb]'
      }`}
    >
      <div className="sm:min-h-[218px] px-4 pb-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <Icon className="h-9 w-9 text-slate-700" strokeWidth={1.2} />
          <p className="shrink-0 whitespace-nowrap text-right">
            <span className="text-[1.65rem] sm:text-[1.9rem] font-medium leading-none tracking-tight tabular-nums">
              {plan.price <= 0 ? '$0' : formatMoney(plan.price, plan.currency)}
            </span>
            <span className="ml-1 text-[12px] text-slate-500">{cycleLabel(plan)}</span>
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <h3 className="text-[1.2rem]">{plan.name}</h3>
          {popular ? (
            <span className="rounded-full bg-[#0a5cff] px-3 py-1 text-[12px] font-medium text-white">Most Popular</span>
          ) : null}
          {save > 0 ? (
            <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-semibold text-black">Save {save}%</span>
          ) : null}
        </div>
        <p className="tx-muted mt-2 sm:min-h-[48px] text-[15px] leading-[1.5]">
          {plan.description ||
            (plan.maxAssets === null
              ? 'Unlimited personal purchases & warranties.'
              : `Up to ${plan.maxAssets} personal items.`)}
        </p>
        {plan.trialDays > 0 ? (
          <p className="mt-1 text-[13px] font-medium text-[#1d5bff]">{plan.trialDays}-day free trial</p>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col rounded-[24px] bg-white p-5">
        <p className="text-[16px] font-medium">Features Included:</p>
        <ul className="mt-3">
          {shown.map((f) => (
            <li key={f} className="flex items-start gap-3 border-b border-slate-100 py-2.5 text-[15px] last:border-0">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[#1d5bff]" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
        {plan.features.length > VISIBLE ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-2 inline-flex items-center gap-1 self-start text-[13px] font-medium text-[#1d5bff]"
          >
            {open ? 'Show less' : 'See all features'}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        ) : null}
        <div className="mt-auto pt-6">
          <a
            href="#download"
            onClick={(e) => onSectionJump(e, 'download')}
            className={`${popular ? 'tx-btn-dark' : 'tx-btn-light'} h-[50px] w-full text-[16px]`}
          >
            {plan.trialDays > 0 ? `Start ${plan.trialDays}-Day Free Trial` : 'Get Started'}
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export function SubscriptionsSection({
  plans,
  isLoading = false,
  failed = false,
  retrying = false,
  onRetry,
  onSectionJump,
}: {
  plans: SubscriptionPlanItem[];
  isLoading?: boolean;
  failed?: boolean;
  retrying?: boolean;
  onRetry?: () => void;
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}) {
  const cols =
    plans.length <= 1
      ? 'max-w-md mx-auto'
      : plans.length === 2
        ? 'md:grid-cols-2 max-w-3xl mx-auto'
        : plans.length === 3
          ? 'md:grid-cols-3'
          : plans.length === 4
            ? 'md:grid-cols-2 xl:grid-cols-4'
            : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <section id="subscriptions" className="scroll-mt-24 px-4 py-10 sm:py-16">
      <div className={`tx-panel mx-auto px-4 py-9 sm:px-8 sm:py-20 ${plans.length === 4 ? 'max-w-[1360px]' : 'max-w-[1200px]'}`}>
        <Reveal className="text-center">
          <SectionTag>Our Pricing</SectionTag>
          <h2 className="mx-auto mt-5 max-w-[760px] text-[1.75rem] sm:text-5xl lg:text-[3.4rem]">
            <TwoTone dark="One App, Every Purchase." soft="Choose Your Plan." />
          </h2>
          <p className="tx-muted mx-auto mt-5 max-w-[560px] text-[17px] leading-[1.6]">
            Pick the plan that fits you. Plans, prices and trials are managed
            live, so you always see what is currently available.
          </p>
        </Reveal>

        {plans.length === 0 ? (
          isLoading ? (
            <div className="mx-auto mt-12 grid max-w-[900px] gap-4 md:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-[320px] animate-pulse rounded-[32px] bg-slate-100/80" />
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-12 max-w-[520px] rounded-[28px] bg-white p-8 text-center ring-1 ring-slate-200/80">
              <p className="text-[18px] font-medium">
                {failed ? "We couldn't load the plans" : 'No plans published yet'}
              </p>
              <p className="tx-muted mt-2 text-[15px] leading-[1.55]">
                {failed
                  ? 'The server did not respond. Please check your connection and try again.'
                  : 'Plans will appear here as soon as they are published.'}
              </p>
              {failed && onRetry ? (
                <button type="button" onClick={onRetry} disabled={retrying} className="tx-btn-dark mt-6 h-[46px] px-6 text-[15px] disabled:opacity-60">
                  {retrying ? 'Retrying…' : 'Try again'}
                </button>
              ) : null}
            </div>
          )
        ) : null}

        <Stagger className={`mt-7 grid grid-cols-1 gap-4 sm:mt-12 ${cols}`}>
          {plans.map((plan, i) => (
            <StaggerChild key={plan.id} index={i}>
              <PlanCard plan={plan} plans={plans} index={i} onSectionJump={onSectionJump} />
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
