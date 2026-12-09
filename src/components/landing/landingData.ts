
export type SupportedCurrency = 'USD' | 'EUR' | 'GBP' | 'BDT';

export const CURRENCY_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  BDT: 120,
};
