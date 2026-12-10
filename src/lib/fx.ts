import { useQuery } from '@tanstack/react-query';

/** Units of each currency per 1 USD (public, keyless rates; only used for display totals). */
async function fetchUsdRates(): Promise<Record<string, number>> {
  const res = await fetch('https://open.er-api.com/v6/latest/USD');
  if (!res.ok) throw new Error('rates unavailable');
  const json = (await res.json()) as { rates?: Record<string, number> };
  return json.rates ?? {};
}

export function useUsdRates() {
  return useQuery({
    queryKey: ['fx', 'usd-rates'],
    queryFn: fetchUsdRates,
    staleTime: 6 * 60 * 60 * 1000,
    retry: false,
  });
}

/** Convert an amount in `code` to USD, or null when no rate is known. */
export function toUsd(
  amount: number,
  code: string,
  rates?: Record<string, number>,
): number | null {
  const c = code.toUpperCase();
  if (c === 'USD') return amount;
  const rate = rates?.[c];
  return rate ? amount / rate : null;
}
