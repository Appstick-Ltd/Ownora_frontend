'use client';

import { useCallback, useEffect, useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Smartphone } from 'lucide-react';
import type { Swiper as SwiperInstance } from 'swiper';
import { A11y, Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import { formatMoney } from '../../lib/format';
import type { SubscriptionPlanItem } from '../../lib/types';
import { Reveal } from './MotionPrimitives';

function formatBillingLabel(plan: SubscriptionPlanItem): string {
  if (plan.price <= 0 || plan.billingCycle === 'free') return 'Free forever';
  if (plan.billingCycle === 'yearly') return '/ year';
  if (plan.billingCycle === 'lifetime') return 'one-time';
  return '/ month';
}

interface SubscriptionsSectionProps {
  plans: SubscriptionPlanItem[];
}

export function SubscriptionsSection({ plans }: SubscriptionsSectionProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const enableLoop = plans.length > 1;

  const syncAutoplay = useCallback(
    (swiper: SwiperInstance | null) => {
      if (!swiper || !swiper.autoplay) return;
      const isSmallDevice =
        typeof window !== 'undefined' &&
        window.matchMedia('(max-width: 1023px)').matches;
      if (isSmallDevice && enableLoop) {
        swiper.autoplay.start();
      } else {
        swiper.autoplay.stop();
      }
    },
    [enableLoop],
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const handleChange = () => syncAutoplay(swiperRef.current);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [syncAutoplay]);

  return (
    <section id="subscriptions" className="scroll-mt-20 py-10 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0162FD]">
              Plans
            </p>
            <h2 className="mt-1.5 text-[1.5rem] sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-[-0.025em] text-[#0F172A] leading-[1.16]">
              Simple plans
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#64748B]">
              View Ownora tiers available in the mobile app.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end shrink-0">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous plan"
              className="h-10 w-10 rounded-xl bg-[#F4F7FB] hover:bg-[#EFF5FF] text-[#0F172A] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next plan"
              className="h-10 w-10 rounded-xl bg-[#F4F7FB] hover:bg-[#EFF5FF] text-[#0F172A] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.06} className="mt-7 sm:mt-10">
          <Swiper
            modules={[Pagination, Navigation, A11y, Autoplay]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              syncAutoplay(swiper);
            }}
            loop={enableLoop}
            speed={550}
            autoplay={{
              delay: 3200,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            spaceBetween={16}
            slidesPerView={1}
            grabCursor
            pagination={{ clickable: true }}
            breakpoints={{
              640: {
                slidesPerView: 2,
                spaceBetween: 20,
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 24,
              },
            }}
            className="pb-12 [&_.swiper-wrapper]:items-stretch [&_.swiper-slide]:!h-auto [&_.swiper-pagination]:bottom-0 [&_.swiper-pagination-bullet]:h-2 [&_.swiper-pagination-bullet]:w-2 [&_.swiper-pagination-bullet]:bg-slate-300 [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet-active]:w-6 [&_.swiper-pagination-bullet-active]:rounded-full [&_.swiper-pagination-bullet-active]:!bg-[#0162FD]"
          >
            {plans.map((plan) => {
              const isHighlighted = plan.isPopular;
              const cycleLabel = formatBillingLabel(plan);

              return (
                <SwiperSlide key={plan.id} className="flex">
                  <div
                    className={`w-full h-full rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col justify-between ${
                      isHighlighted
                        ? 'bg-[#0162FD] text-white'
                        : 'bg-[#F4F7FB] text-[#0F172A]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2.5">
                        <h3 className="text-base sm:text-lg font-bold">
                          {plan.name}
                        </h3>
                        {isHighlighted ? (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0162FD] shrink-0">
                            Popular
                          </span>
                        ) : plan.billingCycle === 'yearly' ? (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0162FD] shrink-0">
                            Annual Tier
                          </span>
                        ) : (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#475569] shrink-0">
                            Standard
                          </span>
                        )}
                      </div>

                      <div className="mt-4 sm:mt-5 flex items-baseline gap-1.5">
                        <span className="text-[1.85rem] sm:text-[2.25rem] font-extrabold tracking-tight tabular-nums">
                          {plan.price <= 0
                            ? 'Free'
                            : formatMoney(plan.price, plan.currency)}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isHighlighted ? 'text-blue-100' : 'text-[#64748B]'
                          }`}
                        >
                          {cycleLabel}
                        </span>
                      </div>

                      <p
                        className={`mt-2.5 sm:mt-3 text-[13.5px] sm:text-sm leading-relaxed ${
                          isHighlighted ? 'text-blue-100' : 'text-[#475569]'
                        }`}
                      >
                        {plan.description ||
                          (plan.maxAssets === null
                            ? 'Unlimited personal purchases & warranties.'
                            : `Up to ${plan.maxAssets} personal items.`)}
                      </p>

                      <ul className="mt-5 sm:mt-6 space-y-2 sm:space-y-2.5">
                        {plan.features.map((feat) => (
                          <li
                            key={feat}
                            className={`flex items-start gap-2.5 text-[13px] sm:text-sm ${
                              isHighlighted ? 'text-white/95' : 'text-[#334155]'
                            }`}
                          >
                            <Check
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                isHighlighted
                                  ? 'text-[#A7F3D0]'
                                  : 'text-[#059669]'
                              }`}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className={`mt-6 sm:mt-8 rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold ${
                        isHighlighted
                          ? 'bg-white/15 text-white'
                          : 'bg-white text-[#475569]'
                      }`}
                    >
                      <Smartphone
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isHighlighted ? 'text-blue-100' : 'text-[#0162FD]'
                        }`}
                      />
                      <span>
                        {plan.maxAssets === null
                          ? 'Unlimited items • In app'
                          : `Up to ${plan.maxAssets} items • In app`}
                      </span>
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </Reveal>
      </div>
    </section>
  );
}
