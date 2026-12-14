export const PUBLIC_NAV_OFFSET = 72;

export const LANDING_SECTION_IDS = [
  'home',
  'about',
  'features',
  'channels',
  'workflow',
  'calculator',
  'security',
  'subscriptions',
  'faq',
  'download',
] as const;

export function scrollToLandingSection(
  sectionId: string,
  smooth = true,
): void {
  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    return;
  }

  const el = document.getElementById(sectionId);
  if (!el) return;

  const targetTop = Math.max(
    0,
    el.getBoundingClientRect().top + window.scrollY - PUBLIC_NAV_OFFSET,
  );
  window.scrollTo({ top: targetTop, behavior: smooth ? 'smooth' : 'auto' });
}
