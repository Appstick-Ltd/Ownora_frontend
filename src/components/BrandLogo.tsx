import { Link } from 'react-router-dom';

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
  return (
    <Link to={to} className="inline-flex items-center gap-3 group">
      <div className="h-10 w-10 rounded-xl ownora-gradient p-0.5 shadow-sm shadow-blue-500/20 flex items-center justify-center overflow-hidden bg-white">
        <img
          src="/ownora-logo.png"
          alt="Ownora"
          className="h-full w-full rounded-[10px] object-contain bg-white"
        />
      </div>
      <div className="leading-tight">
        <span
          className={`block font-bold tracking-tight text-lg ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Ownora
        </span>
        {subtitle ? (
          <span
            className={`block text-[11px] font-medium tracking-wide uppercase ${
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
