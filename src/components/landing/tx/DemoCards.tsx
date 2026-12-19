'use client';

import { BellRing, FileText, Package, ShieldCheck, TrendingUp } from 'lucide-react';

/**
 * Small "app UI" cards with sample purchase data. They mirror what the real
 * app stores (invoice, serial, SKU, seller, tax, warranty, return deadline,
 * asset value history), so every section has a real-looking visual.
 */

const CARD =
  'w-[236px] rounded-2xl bg-white p-3.5 text-left text-slate-900 shadow-[0_24px_40px_-20px_rgba(15,23,42,.55)] ring-1 ring-white/70';

function Badge({ children, tone }: { children: React.ReactNode; tone: 'green' | 'amber' | 'blue' }) {
  const t =
    tone === 'green'
      ? 'bg-emerald-50 text-emerald-700'
      : tone === 'amber'
        ? 'bg-amber-50 text-amber-700'
        : 'bg-sky-50 text-sky-700';
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${t}`}>{children}</span>;
}

export function ReceiptDemo() {
  const rows = [
    ['Seller', 'Amazon'],
    ['Serial', 'SN-48213907'],
    ['Tax', '5% VAT'],
    ['Total', '$348.00'],
  ];
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
          <FileText className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[12px] font-semibold">Sony WH-1000XM5</p>
          <p className="text-[10px] text-slate-500">Invoice saved</p>
        </div>
      </div>
      <div className="mt-3 divide-y divide-slate-100 rounded-xl bg-slate-50 px-2.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between py-1.5 text-[11px]">
            <span className="text-slate-500">{k}</span>
            <span className="font-medium">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex gap-1.5">
        <Badge tone="blue">Invoice PDF</Badge>
        <Badge tone="green">Warranty receipt</Badge>
      </div>
    </div>
  );
}

export function ReturnDemo() {
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          <BellRing className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[12px] font-semibold">Return deadline</p>
          <p className="text-[10px] text-slate-500">Sony WH-1000XM5</p>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px]">
        <span className="text-slate-500">Return period</span>
        <span className="font-semibold text-orange-600">8 days left</span>
      </div>
      <p className="mt-2.5 rounded-xl bg-amber-50 px-2.5 py-2 text-[10.5px] leading-snug text-amber-800">
        Alert sent: deadline is within 30 days.
      </p>
    </div>
  );
}

export function WarrantyDemo() {
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12px] font-semibold">LG C3 55&quot; OLED</p>
            <p className="text-[10px] text-slate-500">Best Buy</p>
          </div>
        </div>
        <Badge tone="green">Active</Badge>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[10.5px]">
        <div className="rounded-xl bg-slate-50 p-2">
          <p className="text-slate-500">Warranty</p>
          <p className="mt-0.5 text-[12px] font-semibold">2 years</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-2">
          <p className="text-slate-500">Ends</p>
          <p className="mt-0.5 text-[12px] font-semibold">Mar 2028</p>
        </div>
      </div>
      <p className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-slate-600">
        <FileText className="h-3.5 w-3.5 text-sky-600" /> Warranty receipt attached
      </p>
    </div>
  );
}

export function ValueDemo() {
  return (
    <div className={CARD}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] text-slate-500">MacBook Pro 14&quot;</p>
          <p className="mt-0.5 text-[20px] font-semibold tracking-tight">$1,520</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
          <TrendingUp className="h-3 w-3" /> 76% kept
        </span>
      </div>
      <svg viewBox="0 0 200 64" className="mt-2 h-16 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="vd" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#38bdf8" stopOpacity=".35" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 8 L40 16 L80 26 L120 34 L160 42 L200 48 L200 64 L0 64Z" fill="url(#vd)" />
        <path d="M0 8 L40 16 L80 26 L120 34 L160 42 L200 48" fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {[[0, 8], [40, 16], [80, 26], [120, 34], [160, 42], [200, 48]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3" fill="#fff" stroke="#0ea5e9" strokeWidth="2" />
        ))}
      </svg>
      <p className="mt-1 text-[10.5px] text-slate-500">Value history · 6 updates</p>
    </div>
  );
}

export function DetailsDemo() {
  const rows = [
    ['Seller / Store', 'Apple Store'],
    ['SKU', 'MKGR3LL/A'],
    ['Serial', 'C02XK1…'],
    ['Discount', '10% off'],
    ['Tax', '5% VAT'],
  ];
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
          <Package className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[12px] font-semibold">Purchase details</p>
          <p className="text-[10px] text-slate-500">Online · Qty 1</p>
        </div>
      </div>
      <div className="mt-3 divide-y divide-slate-100 rounded-xl bg-slate-50 px-2.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between py-1.5 text-[11px]">
            <span className="text-slate-500">{k}</span>
            <span className="font-medium">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FamilyDemo() {
  const items: [string, string, 'green' | 'amber'][] = [
    ['Samsung Fridge', '3 yr warranty', 'green'],
    ['Dyson V15', '1 yr warranty', 'amber'],
    ['Bosch Washer', '2 yr warranty', 'green'],
  ];
  return (
    <div className={CARD}>
      <p className="text-[12px] font-semibold">Home appliances</p>
      <div className="mt-2.5 space-y-2">
        {items.map(([n, w, t]) => (
          <div key={n} className="flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-2">
            <div>
              <p className="text-[11.5px] font-semibold">{n}</p>
              <p className="text-[10px] text-slate-500">{w}</p>
            </div>
            <Badge tone={t}>{t === 'green' ? 'Active' : 'Expiring'}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
