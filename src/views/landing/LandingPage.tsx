'use client';

import { useEffect, useMemo, type MouseEvent } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useToast } from '../../components/Toast';
import { DownloadSection } from '../../components/landing/DownloadSection';
import { FaqSection } from '../../components/landing/FaqSection';
import { FeaturesSection } from '../../components/landing/FeaturesSection';
import { HeroSection } from '../../components/landing/HeroSection';
import { ScrollProgressBar } from '../../components/landing/MotionPrimitives';
import { PersonaSection } from '../../components/landing/PersonaSection';
import { ScenariosSection } from '../../components/landing/ScenariosSection';
import { ShowcaseSection } from '../../components/landing/ShowcaseSection';
import { TipsSection } from '../../components/landing/TipsSection';
import { SubscriptionsSection } from '../../components/landing/SubscriptionsSection';
import { WorkflowSection } from '../../components/landing/WorkflowSection';
import {
  usePublicSiteSettingsQuery,
  usePublicSubscriptionPlansQuery,
} from '../../lib/queries';
import { scrollToLandingSection } from '../../lib/scroll';

export function LandingPage() {
  const toast = useToast();
  const { data: site } = usePublicSiteSettingsQuery();

  const {
    data: livePlans,
    isLoading: plansLoading,
    isFetching: plansFetching,
    refetch: refetchPlans,
  } = usePublicSubscriptionPlansQuery();
  const plans = useMemo(
    () => [...(livePlans ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [livePlans],
  );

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
    const url = platform === 'Google Play' ? site?.googlePlayUrl : site?.appStoreUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    toast.info(
      `Ownora for ${platform} will open once the mobile store listing is published.`,
    );
  };

  return (
    <div className="tx-root relative flex min-h-screen flex-col overflow-x-clip bg-white">
      <ScrollProgressBar />
      <PublicNavbar />

      <main className="relative z-10 flex-1 overflow-x-clip">
        <HeroSection onSectionJump={handleInPageJump} />
        <ShowcaseSection onStoreClick={handleStoreClick} />
        <FeaturesSection />
        <PersonaSection />
        <ScenariosSection />
        <SubscriptionsSection
          plans={plans}
          isLoading={plansLoading}
          failed={livePlans === null}
          retrying={plansFetching}
          onRetry={() => void refetchPlans()}
          onSectionJump={handleInPageJump}
        />
        <FaqSection />
        <WorkflowSection onStoreClick={handleStoreClick} />
        <TipsSection />
        <DownloadSection onStoreClick={handleStoreClick} />
      </main>

      <PublicFooter />
    </div>
  );
}
