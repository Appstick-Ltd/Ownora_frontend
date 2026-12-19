'use client';

import { AppShot, PhoneFrame } from './tx/Phones';
import { Reveal, SectionTag, TwoTone } from './tx/TxKit';

/** Real Ownora app screens (from /public/images). Personal-profile screens are left out on purpose. */
const SHOTS: { src: string; title: string; note: string }[] = [
  { src: '/images/home.jpeg', title: 'Home', note: 'Asset value, reminders and recent buys' },
  { src: '/images/purchases.jpeg', title: 'Purchases', note: 'Every purchase in one list' },
  { src: '/images/prucehase-details.jpeg', title: 'Purchase Details', note: 'Seller, serial, SKU and price' },
  { src: '/images/asset.jpeg', title: 'Assets', note: 'Total value of what you own' },
  { src: '/images/asset-details.jpeg', title: 'Asset Details', note: 'Present value and depreciation' },
  { src: '/images/warranty.jpeg', title: 'Warranty', note: 'Active, expiring and expired' },
  { src: '/images/notification-history.jpeg', title: 'Notifications', note: 'Reminders and alerts in one place' },
  { src: '/images/notification.jpeg', title: 'Alert Settings', note: 'Warranty and return deadline alerts' },
  { src: '/images/referall.jpeg', title: 'Refer & Unlock', note: 'Share your code, earn Pro days' },
  { src: '/images/subscriptionplan.jpeg', title: 'Pro Plans', note: 'Pick the plan that fits you' },
  { src: '/images/billing-history.jpeg', title: 'Billing History', note: 'Plans and payment records' },
  { src: '/images/banrdsandall.jpeg', title: 'Categories & Taxes', note: 'Manage categories, brands and VAT' },
  { src: '/images/currency.jpeg', title: 'Currency', note: 'Choose the currency you use' },
  { src: '/images/support.jpeg', title: 'Support & Legal', note: 'Help, privacy and terms' },
  { src: '/images/changepass.jpeg', title: 'Password & Security', note: 'Keep your account secure' },
  { src: '/images/signin.jpeg', title: 'Sign In', note: 'Google or your email' },
];

function Slide({ s }: { s: (typeof SHOTS)[number] }) {
  return (
    <figure className="w-[190px] shrink-0 sm:w-[228px]">
      <div className="h-[330px] w-[160px] sm:h-[470px] sm:w-[228px]">
        <div className="origin-top-left scale-[.55] sm:scale-[.786]">
          <PhoneFrame tone="black">
            <AppShot src={s.src} alt={`Ownora app: ${s.title}`} />
          </PhoneFrame>
        </div>
      </div>
      <figcaption className="mt-3 text-center">
        <p className="text-[15px] font-medium text-slate-900">{s.title}</p>
        <p className="tx-muted mt-0.5 text-[13px] leading-snug">{s.note}</p>
      </figcaption>
    </figure>
  );
}

export function AppGallerySection() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section id="screens" className="relative scroll-mt-24 py-8 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-5 text-center">
        <Reveal>
          <SectionTag>App Screens</SectionTag>
          <h2 className="mx-auto mt-5 max-w-[760px] text-[1.75rem] sm:text-5xl lg:text-[3.4rem]">
            <TwoTone dark="See Every Screen of" soft="Your Smart Vault." />
          </h2>
          <p className="tx-muted mx-auto mt-5 max-w-[560px] text-[16px] leading-[1.6] sm:text-[18px]">
            Real screens from the Ownora app, from your home dashboard to
            warranty alerts and referral rewards.
          </p>
        </Reveal>
      </div>

      <Reveal delay={0.1} className="mt-8 sm:mt-12">
        <div className="overflow-hidden py-6 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="tx-marquee flex w-max gap-5 sm:gap-7" style={{ animationDuration: '90s' }}>
            {row.map((s, k) => (
              <Slide key={`${s.src}-${k}`} s={s} />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
