import type { SubscriptionPlanItem } from '../../lib/types';

export type SupportedCurrency = 'USD' | 'EUR' | 'GBP' | 'BDT';
export type PurchaseCategory = 'all' | 'electronics' | 'home' | 'audio';

export const CURRENCY_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  BDT: 120,
};

export interface SamplePurchaseItem {
  id: string;
  productName: string;
  merchant: string;
  category: Exclude<PurchaseCategory, 'all'>;
  categoryLabel: string;
  serialNumber: string;
  purchaseDate: string;
  paidUsd: number;
  resaleUsd: number;
  receiptType: 'Invoice PDF' | 'Receipt Photo';
  statusTone: 'active' | 'return' | 'expiring';
  statusLabel: string;
  warrantyTerm: string;
}

export const SAMPLE_PURCHASES: SamplePurchaseItem[] = [
  {
    id: 'pur-1',
    productName: 'MacBook Pro 14" M3',
    merchant: 'Apple Store',
    category: 'electronics',
    categoryLabel: 'Laptops',
    serialNumber: 'C02YN4X9MD6R',
    purchaseDate: 'May 14, 2025',
    paidUsd: 1999,
    resaleUsd: 1540,
    receiptType: 'Invoice PDF',
    statusTone: 'active',
    statusLabel: '18 mos warranty left',
    warrantyTerm: '24-month AppleCare+',
  },
  {
    id: 'pur-2',
    productName: 'Sony WH-1000XM5',
    merchant: 'Amazon',
    category: 'audio',
    categoryLabel: 'Audio',
    serialNumber: 'SN-88421-XM5',
    purchaseDate: 'Nov 28, 2026',
    paidUsd: 348,
    resaleUsd: 260,
    receiptType: 'Receipt Photo',
    statusTone: 'return',
    statusLabel: '9 days left to return',
    warrantyTerm: '12-month manufacturer',
  },
  {
    id: 'pur-3',
    productName: 'LG C3 55" OLED TV',
    merchant: 'Best Buy',
    category: 'home',
    categoryLabel: 'Appliances',
    serialNumber: 'LG-409C3-55',
    purchaseDate: 'Jan 04, 2025',
    paidUsd: 1299,
    resaleUsd: 940,
    receiptType: 'Invoice PDF',
    statusTone: 'expiring',
    statusLabel: 'Warranty ends in 24d',
    warrantyTerm: '24-month retailer',
  },
  {
    id: 'pur-4',
    productName: 'Breville Barista Express',
    merchant: 'Williams Sonoma',
    category: 'home',
    categoryLabel: 'Kitchen',
    serialNumber: 'BES870XL-91',
    purchaseDate: 'Aug 19, 2025',
    paidUsd: 699,
    resaleUsd: 510,
    receiptType: 'Receipt Photo',
    statusTone: 'active',
    statusLabel: 'Covered until Aug 2027',
    warrantyTerm: '24-month manufacturer',
  },
];

export interface WorkflowStep {
  step: string;
  title: string;
  body: string;
  note: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    title: 'Capture purchase & receipt',
    body: 'Log the item, merchant, SKU, serial number, tax, and attach the invoice PDF or camera photo right after checkout.',
    note: 'Works for online orders and in-store paper receipts',
  },
  {
    step: '02',
    title: 'Separate return & warranty windows',
    body: 'Track short retailer return cutoffs independently from 1-to-5 year manufacturer coverage so neither slips by.',
    note: 'Push reminders 30 days and 7 days before expiry',
  },
  {
    step: '03',
    title: 'Monitor resale value & claim quickly',
    body: 'Update estimated resale value as items age and retrieve verified proof of purchase in seconds during a repair claim.',
    note: 'Track portfolio totals in USD, EUR, GBP, or BDT',
  },
];

export interface GuideArticle {
  id: string;
  tag: string;
  readTime: string;
  title: string;
  desc: string;
  body: string;
  checklist: string[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    id: 'receipts',
    tag: 'Receipts',
    readTime: '3 min',
    title: 'Save receipts before paper fades',
    desc: 'Capture invoice details before thermal ink disappears.',
    body: 'Service centers reject claims without a clear invoice date and serial match. Storing a receipt photo or PDF with tax and merchant details keeps every claim ready.',
    checklist: [
      'Attach the invoice PDF or photo on purchase day',
      'Save device serial number & SKU early',
      'Record store discount, shipping, and VAT',
      'Tag category & brand for instant lookup',
    ],
  },
  {
    id: 'valuation',
    tag: 'Resale',
    readTime: '4 min',
    title: 'Know when to sell or upgrade',
    desc: 'Track depreciation across electronics over time.',
    body: 'Electronics lose most value within 12 to 36 months. Updating estimated resale prices helps you decide when to sell in USD, EUR, GBP, or BDT.',
    checklist: [
      'Promote major gear into tracked assets',
      'Update resale estimates every 6 months',
      'Log battery swaps or repairs for proof',
      'Check warranty months left before selling',
    ],
  },
  {
    id: 'warranties',
    tag: 'Warranty',
    readTime: '3 min',
    title: 'Catch return & warranty cutoffs',
    desc: 'Keep short return windows separate from long coverage.',
    body: 'Separating store return dates from multi-year manufacturer warranties prevents missed deadlines and lets you inspect gear before free coverage expires.',
    checklist: [
      'Set retailer return cutoff on delivery day',
      'Track manufacturer warranty separately',
      'Review items expiring within 30 days',
      'Keep serial numbers linked to receipts',
    ],
  },
];

export const FALLBACK_SUBSCRIPTION_PLANS: SubscriptionPlanItem[] = [
  {
    id: 'starter-free',
    name: 'Starter',
    slug: 'starter-free',
    description: 'Everyday receipts & warranty tracking.',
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
    description: 'Unlimited vault, resale history & alerts.',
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
