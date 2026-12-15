'use client';

import Link from 'next/link';
import { usePublicSiteSettingsQuery } from '../lib/queries';

interface BrandLogoProps {
  to?: string;
  subtitle?: string;
  dark?: boolean;
}

export function BrandLogo({
  to = '/',
  subtitle,
  dark = false,
}: BrandLogoProps) {
  const { data: site, isPending } = usePublicSiteSettingsQuery();
  const siteName = site?.siteName || 'Ownora';
  const logo = site?.siteLogo || '/ownora-logo.png';
  return (
    <Link href={to} className={`inline-flex items-center gap-2.5 sm:gap-3 group min-w-0 max-w-full transition-opacity duration-200 ${isPending ? 'opacity-0' : 'opacity-100'}`}>
      {/* The logo is shown as uploaded: no extra frame, gradient or background. */}
      <img
        src={logo}
        alt={siteName}
        className="h-9 sm:h-10 w-auto max-w-[56px] shrink-0 object-contain"
      />
      <div className="leading-tight min-w-0">
        <span
          className={`block font-bold tracking-tight text-[15px] sm:text-base lg:text-lg truncate `}
        >
          {siteName}
        </span>
        {subtitle ? (
          <span
            className={`block text-[9.5px] sm:text-[10.5px] lg:text-[11px] font-medium tracking-wide uppercase truncate ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
