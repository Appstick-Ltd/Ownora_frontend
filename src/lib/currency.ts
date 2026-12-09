import cc from 'currency-codes';

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}

const symbolCache = new Map<string, string>();

/** Currency symbol for an ISO 4217 code (e.g. BDT -> ৳). Falls back to the code. */
export function currencySymbol(code: string): string {
  const upper = (code || '').trim().toUpperCase();
  if (!upper) return '';
  const cached = symbolCache.get(upper);
  if (cached) return cached;
  let symbol = upper;
  try {
    const part = new Intl.NumberFormat('en', {
      style: 'currency',
      currency: upper,
      currencyDisplay: 'narrowSymbol',
    })
      .formatToParts(0)
      .find((p) => p.type === 'currency');
    if (part?.value) symbol = part.value;
  } catch {
    /* unsupported code: keep the code itself */
  }
  symbolCache.set(upper, symbol);
  return symbol;
}

let cachedOptions: CurrencyOption[] | null = null;

/** All active ISO 4217 currencies from the `currency-codes` package. */
export function listCurrencies(): CurrencyOption[] {
  if (cachedOptions) return cachedOptions;
  cachedOptions = cc.data
    .map((c) => ({
      code: c.code,
      name: c.currency,
      symbol: currencySymbol(c.code),
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
  return cachedOptions;
}

export function currencyName(code: string): string {
  return cc.code((code || '').toUpperCase())?.currency ?? '';
}
