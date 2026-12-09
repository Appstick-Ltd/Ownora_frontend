'use client';

import type { MouseEvent } from 'react';
import { Check, Smartphone } from 'lucide-react';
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

interface SubscriptionsSectionProps {
  plans: SubscriptionPlanItem[];
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export function SubscriptionsSection({
  plans,
  onSectionJump,
}: SubscriptionsSectionProps) {
  return (
    <section id="subscriptions" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
            Membership Plans
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            Transparent pricing for every vault
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-300 leading-relaxed">
            Start free with up to 15 purchases, or unlock unlimited receipts
            and proactive warranty alerts in the mobile app.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {plans.map((plan) => {
            const isHighlighted = plan.isPopular;
            const cycleLabel = formatBillingLabel(plan);

            return (
              <StaggerItem key={plan.id}>
                <GsapTiltCard
                  maxTilt={6}
                  className={`relative h-full p-6 sm:p-7 flex flex-col justify-between ${isHighlighted
                    ? '!border-sky-400/60 shadow-[0_24px_56px_-18px_rgba(14,165,233,0.32)]'
                    : ''
                    }`}
                >
                  {isHighlighted ? (
                    <div
                      aria-hidden="true"
                      className="absolute top-0 inset-x-0 h-1.5 ownora-gradient-flow"
                    />
                  ) : null}

                  <div>
                    <div className="flex items-center justify-between gap-2.5">
                      <h3 className="text-lg font-bold text-white">
                        {plan.name}
                      </h3>
                      {isHighlighted ? (
                        <span className="rounded-full bg-sky-500/20 border border-sky-400/40 px-2.5 py-1 text-[11px] font-bold text-sky-300 shrink-0">
                          Most Popular
                        </span>
                      ) : plan.billingCycle === 'yearly' ? (
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300 shrink-0">
                          Save 30%
                        </span>
                      ) : (
                        <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-300 shrink-0">
                          Starter
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-[2rem] sm:text-[2.4rem] font-extrabold tracking-tight text-white tabular-nums">
                        {plan.price <= 0
                          ? 'Free'
                          : formatMoney(plan.price, plan.currency)}
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-slate-400">
                        {cycleLabel}
                      </span>
                    </div>

                    {plan.trialDays > 0 ? (
                      <p className="mt-1 text-xs font-semibold text-emerald-400">
                        Includes {plan.trialDays}-day free trial
                      </p>
                    ) : null}

                    <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                      {plan.description ||
                        (plan.maxAssets === null
                          ? 'Unlimited personal purchases & warranties.'
                          : `Up to ${plan.maxAssets} personal items.`)}
                    </p>

                    <div className="my-5 h-px bg-white/10" />

                    <ul className="space-y-2.5">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-slate-200"
                        >
                          <Check className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href="#download"
                    onClick={(e) => onSectionJump(e, 'download')}
                    className={`mt-7 min-h-[46px] px-4 py-2.5 text-xs sm:text-sm ${isHighlighted
                      ? 'ownora-btn-primary'
                      : 'ownora-btn-secondary'
                      }`}
                  >
                    <Smartphone className="h-4 w-4 shrink-0" />
                    <span>
                      {plan.maxAssets === null
                        ? 'Unlock in Mobile App'
                        : `Start Free (${plan.maxAssets} Items)`}
                    </span>
                  </a>
                </GsapTiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
