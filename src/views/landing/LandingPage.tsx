'use client';

import { useEffect, useMemo, type MouseEvent } from 'react';
import { MotionConfig } from 'framer-motion';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useToast } from '../../components/Toast';
import { DownloadSection } from '../../components/landing/DownloadSection';
import { FeaturesSection } from '../../components/landing/FeaturesSection';
import { GuidesSection } from '../../components/landing/GuidesSection';
import { HeroSection } from '../../components/landing/HeroSection';
import { MobileAppBar } from '../../components/landing/MobileAppBar';
import { ScrollProgressBar } from '../../components/landing/MotionPrimitives';
import { SubscriptionsSection } from '../../components/landing/SubscriptionsSection';
import { WorkflowSection } from '../../components/landing/WorkflowSection';
import { FALLBACK_SUBSCRIPTION_PLANS } from '../../components/landing/landingData';
import { usePublicSubscriptionPlansQuery } from '../../lib/queries';
import { scrollToLandingSection } from '../../lib/scroll';

export function LandingPage() {
  const toast = useToast();

  const { data: livePlans } = usePublicSubscriptionPlansQuery();
  const plans = useMemo(() => {
    if (!livePlans || livePlans.length === 0) return FALLBACK_SUBSCRIPTION_PLANS;
    return [...livePlans].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [livePlans]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const target = hash.slice(1);
      requestAnimationFrame(() => scrollToLandingSection(target, true));
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleInPageJump = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    e.preventDefault();
    window.history.replaceState(null, '', `/#${sectionId}`);
    scrollToLandingSection(sectionId, true);
  };

  const handleStoreClick = (platform: 'Google Play' | 'App Store') => {
    toast.info(
      `Ownora for ${platform} will open once the mobile store listing is published.`,
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#0A0F1C] overflow-x-clip">
        <ScrollProgressBar />
        <PublicNavbar />

        <main className="bg-white overflow-x-clip">
          <HeroSection onSectionJump={handleInPageJump} />
          <FeaturesSection />
          <WorkflowSection />
          <SubscriptionsSection plans={plans} />
          <GuidesSection />
          <DownloadSection onStoreClick={handleStoreClick} />
        </main>

        <PublicFooter />
        <MobileAppBar />
      </div>
    </MotionConfig>
  );
}
