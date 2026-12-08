import type { SubscriptionPlanItem } from '../../lib/types';

export type SupportedCurrency = 'USD' | 'EUR' | 'GBP' | 'BDT';

export const CURRENCY_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  BDT: 120,
};

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'What receipt and invoice formats can I upload to Ownora?',
    a: 'You can attach PDF invoices from online orders as well as camera photos of paper store receipts, paired with merchant name, SKU, serial number, and tax details.',
  },
  {
    q: 'How are retailer return windows tracked separately from warranties?',
    a: 'Every purchase keeps its short store return cutoff separate from its 1-to-5 year manufacturer warranty, with automatic reminders 30 days and 7 days before expiry.',
  },
  {
    q: 'Which currencies and VAT presets does Ownora support?',
    a: 'Ownora supports USD ($), EUR (€), GBP (£), and BDT (৳) alongside global categories, brands, and regional VAT/tax presets.',
  },
  {
    q: 'What happens to my records if my Ownora Pro plan expires?',
    a: 'All of your saved purchases, receipt attachments, and warranty timelines remain completely intact. Your account simply returns to the Starter Free item limit until you renew.',
  },
  {
    q: 'Does Ownora ever sell or share my purchase data?',
    a: 'Never. Your personal inventory and receipts stay strictly private to your authenticated account over HTTPS/TLS, and you can delete your account and data anytime.',
  },
  {
    q: 'How do referral rewards work inside the Ownora app?',
    a: 'Share your personal referral code with friends—when they join, you earn bonus Ownora Pro days (such as +7 Pro days per verified referral) applied right to your account.',
  },
];

export const FALLBACK_SUBSCRIPTION_PLANS: SubscriptionPlanItem[] = [
  {
    id: 'starter-free',
    name: 'Starter',
    slug: 'starter-free',
    description: 'Everyday receipts & warranty tracking for personal use.',
    price: 0,
    currency: 'USD',
    billingCycle: 'free',
    durationDays: 0,
    trialDays: 0,
    features: [
      'Up to 15 purchases & assets',
      'Receipt photos & invoice PDFs',
      'Warranty & return countdowns',
      'USD, EUR, GBP & BDT support',
    ],
    maxAssets: 15,
    isPopular: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'pro-monthly',
    name: 'Ownora Pro',
    slug: 'pro-monthly',
    description: 'Unlimited vault, resale history & early expiry alerts.',
    price: 5.99,
    currency: 'USD',
    billingCycle: 'monthly',
    durationDays: 30,
    trialDays: 7,
    features: [
      'Unlimited purchases & assets',
      '7-day free trial in mobile app',
      '30d & 7d expiry notifications',
      'Resale value & depreciation log',
      'All 4 currencies & VAT presets',
    ],
    maxAssets: null,
    isPopular: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'pro-yearly',
    name: 'Ownora Pro Annual',
    slug: 'pro-yearly',
    description: 'Full Pro protection at 30% yearly savings.',
    price: 49.99,
    currency: 'USD',
    billingCycle: 'yearly',
    durationDays: 365,
    trialDays: 7,
    features: [
      'Everything in Ownora Pro',
      'Save 30% vs monthly plan',
      'Unlimited PDF & photo backups',
      'Referral bonus (+7 Pro days)',
    ],
    maxAssets: null,
    isPopular: false,
    isActive: true,
    sortOrder: 3,
  },
];
