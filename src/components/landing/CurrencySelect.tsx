'use client';

import { useMemo } from 'react';
import { listCurrencies } from '../../lib/currency';

interface CurrencySelectProps {
  id?: string;
  value: string;
  onChange: (code: string) => void;
  className?: string;
}

/** Dropdown with every active ISO 4217 currency (landing page, dark theme). */
export function CurrencySelect({ id, value, onChange, className = '' }: CurrencySelectProps) {
  const options = useMemo(() => listCurrencies(), []);
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Currency"
      className={`bg-[#0D1526] border border-white/15 text-white font-semibold focus:border-sky-400 focus:outline-none transition-colors cursor-pointer ${className}`}
    >
      {options.map((c) => (
        <option key={c.code} value={c.code}>
          {c.code} ({c.symbol}) - {c.name}
        </option>
      ))}
    </select>
  );
}
