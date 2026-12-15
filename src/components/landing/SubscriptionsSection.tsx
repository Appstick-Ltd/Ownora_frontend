'use client';

import { useState, type MouseEvent } from 'react';
import { Check, ChevronDown, Crown, Smartphone } from 'lucide-react';
import { formatMoney } from '../../lib/format';
import type { SubscriptionPlanItem } from '../../lib/types';
import {
  GsapTiltCard,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

function formatBillingLabel(plan: SubscriptionPlanItem): string {
  if (plan.price <= 0 || plan.billingCycle === 'free') return 'Free forever';
  if (plan.billingCycle === 'yearly') return '/ year';
  if (plan.billingCycle === 'half_yearly') return '/ 6 months';
  if (plan.billingCycle === 'quarterly') return '/ 3 months';
  if (plan.billingCycle === 'lifetime') return 'one-time';
  return '/ month';
}

const DAYS_BY_CYCLE: Record<string, number> = {
  monthly: 30,
  quarterly: 90,
  half_yearly: 180,
  yearly: 365,
};

/** % saved per month vs. the cheapest-per-month monthly plan, if any. */
function savingsPercent(
  plan: SubscriptionPlanItem,
  plans: SubscriptionPlanItem[],
): number {
  const days = DAYS_BY_CYCLE[plan.billingCycle];
  if (!days || days <= 30 || plan.price <= 0) return 0;
  const monthly = plans.find(
    (p) => p.billingCycle === 'monthly' && p.price > 0,
  );
  if (!monthly) return 0;
  const perMonth = plan.price / (days / 30);
  const pct = Math.round((1 - perMonth / monthly.price) * 100);
  return pct > 0 ? pct : 0;
}

const CYCLE_CHIP: Record<string, string> = {
  free: 'Free',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  half_yearly: '6 months',
  yearly: 'Yearly',
  lifetime: 'Lifetime',
};

function cycleChip(plan: SubscriptionPlanItem): string {
  return CYCLE_CHIP[plan.billingCycle] ?? 'Plan';
}

/** Monthly equivalent for multi-month plans (null when not applicable). */
function perMonthPrice(plan: SubscriptionPlanItem): number | null {
  const days = DAYS_BY_CYCLE[plan.billingCycle];
  if (!days || days <= 30 || plan.price <= 0) return null;
  return Math.round((plan.price / (days / 30)) * 100) / 100;
}

function maxGridCols(count: number): string {
  if (count <= 1) return 'md:grid-cols-1 max-w-md mx-auto';
  if (count === 2) return 'sm:grid-cols-2 max-w-3xl mx-auto';
  if (count === 3) return 'md:grid-cols-2 lg:grid-cols-3';
  return 'sm:grid-cols-2 xl:grid-cols-4';
}

const VISIBLE_FEATURES = 4;

function PlanCard({
  plan,
  plans,
  onSectionJump,
}: {
  plan: SubscriptionPlanItem;
  plans: SubscriptionPlanItem[];
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isHighlighted = plan.isPopular;
  const cycleLabel = formatBillingLabel(plan);
  const savings = savingsPercent(plan, plans);
  const perMonth = perMonthPrice(plan);
  const features = plan.features;
  const hasMore = features.length > VISIBLE_FEATURES;
  const shown = expanded ? features : features.slice(0, VISIBLE_FEATURES);

  return (
    <GsapTiltCard
      maxTilt={3}
      className={`relative h-full flex flex-col overflow-hidden ${
        isHighlighted
          ? '!border-sky-500/50 shadow-[0_24px_60px_-20px_rgba(14,165,233,0.45)]'
          : ''
      }`}
    >
      {isHighlighted ? (
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-1 ownora-gradient-flow"
        />
      ) : null}

      <div className="flex-1 flex flex-col p-6">
        <div className="flex items-center justify-between gap-3 h-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky-700/80">
            {cycleChip(plan)}
          </p>
          {isHighlighted ? (
            <span className="shrink-0 rounded-full bg-sky-500/20 border border-sky-500/40 px-2.5 py-1 text-[11px] font-bold text-sky-700 whitespace-nowrap">
              Recommended
            </span>
          ) : null}
        </div>
        <h3
          title={plan.name}
          className="mt-2 text-lg font-bold text-slate-900 leading-snug whitespace-nowrap overflow-hidden text-ellipsis"
        >
          {plan.name}
        </h3>

        <div className="mt-5 flex flex-wrap items-end gap-x-2 gap-y-1">
          <span className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
            {plan.price <= 0 ? 'Free' : formatMoney(plan.price, plan.currency)}
          </span>
          <span className="pb-0.5 text-sm font-medium text-slate-500">
            {cycleLabel}
          </span>
        </div>

        <div className="mt-3 min-h-[26px] flex flex-wrap items-center gap-2">
          {savings > 0 || perMonth || plan.trialDays > 0 ? (
            <>
            {savings > 0 ? (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Save {savings}%
              </span>
            ) : null}
            {plan.trialDays > 0 ? (
              <span className="rounded-full bg-sky-500/10 border border-sky-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                {plan.trialDays}-day free trial
              </span>
            ) : null}
            {perMonth ? (
              <span className="text-xs text-slate-500">
                {formatMoney(perMonth, plan.currency)} / month
              </span>
            ) : null}
            </>
          ) : null}
        </div>

        <p className="mt-4 text-sm text-slate-600 leading-relaxed line-clamp-2 min-h-[2.9rem]">
          {plan.description ||
            (plan.maxAssets === null
              ? 'Unlimited personal purchases & warranties.'
              : `Up to ${plan.maxAssets} personal items.`)}
        </p>

        <div className="my-5 h-px bg-slate-100" />

        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          What&apos;s included
        </p>
        <ul className="mt-3 space-y-2.5">
          {shown.map((feat) => (
            <li
              key={feat}
              className="flex items-start gap-2.5 text-sm text-slate-700"
            >
              <Check className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {hasMore ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-3 inline-flex items-center gap-1 self-start text-xs font-semibold text-sky-700 hover:text-sky-700 transition-colors cursor-pointer"
          >
            {expanded ? 'Show less' : 'See all features'}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        ) : null}

        <div className="mt-auto pt-6">
          <a
            href="#download"
            onClick={(e) => onSectionJump(e, 'download')}
            className={`w-full min-h-[46px] px-4 py-2.5 text-sm ${
              isHighlighted ? 'ownora-btn-primary' : 'ownora-btn-secondary'
            }`}
          >
            <Smartphone className="h-4 w-4 shrink-0" />
            <span>
              {plan.trialDays > 0
                ? `Start ${plan.trialDays}-Day Free Trial`
                : 'Get in Mobile App'}
            </span>
          </a>
        </div>
      </div>
    </GsapTiltCard>
  );
}

interface SubscriptionsSectionProps {
  plans: SubscriptionPlanItem[];
  isLoading?: boolean;
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function SubscriptionsSection({
  plans,
  isLoading = false,
  onSectionJump,
}: SubscriptionsSectionProps) {
  return (
    <section id="subscriptions" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="landing-eyebrow">
            <Crown className="h-3.5 w-3.5 text-sky-600" />
            Membership Plans
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.14]">
            Transparent pricing for every vault
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Pick the plan that fits you. Plans, prices and trials are managed
            live, so you always see what is currently available.
          </p>
        </Reveal>

        {plans.length === 0 ? (
          <p className="mt-10 text-center text-sm text-slate-500">
            {isLoading
              ? 'Loading plans...'
              : 'Plans are not available right now. Please check back soon.'}
          </p>
        ) : null}

        <StaggerGroup
          className={`mt-10 sm:mt-12 grid grid-cols-1 ${maxGridCols(plans.length)} gap-5 sm:gap-6 items-start`}
        >
          {plans.map((plan) => (
            <StaggerItem key={plan.id}>
              <PlanCard plan={plan} plans={plans} onSectionJump={onSectionJump} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
