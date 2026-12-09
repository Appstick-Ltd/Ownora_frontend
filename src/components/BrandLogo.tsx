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
  const { data: site } = usePublicSiteSettingsQuery();
  const siteName = site?.siteName || 'Ownora';
  const logo = site?.siteLogo || '/ownora-logo.png';
  return (
    <Link href={to} className="inline-flex items-center gap-2.5 sm:gap-3 group min-w-0 max-w-full">
      <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl ownora-gradient p-0.5 flex items-center justify-center overflow-hidden bg-white">
        <img
          src={logo}
          alt={siteName}
          className="h-full w-full rounded-[10px] object-contain bg-white"
        />
      </div>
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
