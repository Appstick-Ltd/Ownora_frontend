'use client';

import Link from 'next/link';
import { ArrowRight, KeyRound, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { GsapTiltCard, Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

const SECURITY_PILLARS = [
  {
    icon: Lock,
    iconStyle: 'bg-sky-500/15 text-sky-400 border border-sky-400/25',
    title: 'HTTPS / TLS Transport',
    desc: 'All account sessions, purchase syncs, and uploaded invoice PDFs travel over encrypted channels.',
  },
  {
    icon: ShieldCheck,
    iconStyle: 'bg-emerald-500/15 text-emerald-400 border border-emerald-400/25',
    title: 'Scoped Private Vault',
    desc: 'Your personal assets, receipt images, and warranty dates stay isolated to your authenticated account.',
  },
  {
    icon: KeyRound,
    iconStyle: 'bg-blue-500/15 text-blue-300 border border-blue-400/25',
    title: 'Single-Use OTP Recovery',
    desc: 'Account verification and password resets use single-use OTP checks to prevent unauthorized access.',
  },
  {
    icon: Trash2,
    iconStyle: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/25',
    title: 'Zero Data Selling',
    desc: 'We never monetize or share your spending history—edit or permanently delete your vault anytime.',
  },
];

export function SecuritySection() {
  return (
    <section id="security" className="scroll-mt-20 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <Reveal className="lg:col-span-5 min-w-0 space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-400/30 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Vault Security &amp; Privacy</span>
          </span>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
            Your receipts belong to you—never advertisers.
          </h2>

          <p className="text-[15px] sm:text-base text-slate-300 leading-relaxed">
            Purchase records and invoices are private financial documents.
            Ownora protects your vault with scoped access controls and clear
            user ownership.
          </p>

          <div className="pt-1 flex flex-wrap gap-3">
            <Link
              href="/privacy-policy"
              className="ownora-btn-primary px-5 py-2.5 text-xs sm:text-sm"
            >
              <span>Privacy Policy</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/terms-condition"
              className="ownora-btn-secondary px-5 py-2.5 text-xs sm:text-sm"
            >
              <span>Terms &amp; Conditions</span>
            </Link>
          </div>
        </Reveal>

        <StaggerGroup className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SECURITY_PILLARS.map((item) => (
            <StaggerItem key={item.title}>
              <GsapTiltCard maxTilt={6} className="group h-full p-5 sm:p-6">
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${item.iconStyle}`}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white group-hover:text-sky-300 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </GsapTiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
