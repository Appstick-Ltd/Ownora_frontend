'use client';

import { useEffect, useMemo, type MouseEvent } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useToast } from '../../components/Toast';
import { AboutSection } from '../../components/landing/AboutSection';
import { AmbientBackground } from '../../components/landing/AmbientBackground';
import { CaptureChannelsSection } from '../../components/landing/CaptureChannelsSection';
import { DownloadSection } from '../../components/landing/DownloadSection';
import { FaqSection } from '../../components/landing/FaqSection';
import { FeaturesSection } from '../../components/landing/FeaturesSection';
import { GuidesSection } from '../../components/landing/GuidesSection';
import { HeroSection } from '../../components/landing/HeroSection';
import { ScrollProgressBar } from '../../components/landing/MotionPrimitives';
import { SecuritySection } from '../../components/landing/SecuritySection';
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

  const { data: livePlans, isLoading: plansLoading } =
    usePublicSubscriptionPlansQuery();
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
    <div className="landing-theme relative min-h-screen bg-[#060914] text-slate-50 overflow-x-clip flex flex-col">
      <AmbientBackground variant="dark" />
      <ScrollProgressBar />
      <PublicNavbar dark />

      <main className="relative z-10 flex-1 overflow-x-clip">
        <HeroSection onSectionJump={handleInPageJump} />
        <AboutSection />
        <FeaturesSection />
        <CaptureChannelsSection />
        <WorkflowSection />
        <GuidesSection />
        <SecuritySection />
        <SubscriptionsSection
          plans={plans}
          isLoading={plansLoading}
          onSectionJump={handleInPageJump}
        />
        <FaqSection />
        <DownloadSection onStoreClick={handleStoreClick} />
      </main>

      <PublicFooter dark />
    </div>
  );
}
