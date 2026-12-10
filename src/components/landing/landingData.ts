
export type SupportedCurrency = string;

/** Offline fallback rates (per 1 USD); live rates override these when available. */
export const CURRENCY_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  BDT: 120,
  INR: 83,
  AUD: 1.5,
  CAD: 1.36,
  JPY: 150,
  AED: 3.67,
  SAR: 3.75,
};
