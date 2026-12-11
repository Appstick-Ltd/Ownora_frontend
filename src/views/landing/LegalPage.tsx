'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Info,
  Lock,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { DEFAULT_POLICY_LICENSE } from '../../lib/format';
import { usePublicPolicyQuery } from '../../lib/queries';
import type { PolicyLicenseData } from '../../lib/types';

interface LegalPageProps {
  section: 'privacy' | 'terms' | 'license';
}

interface LegalCardItem {
  tag: string;
  title: string;
  desc: string;
}

interface LegalPointItem {
  title: string;
  desc: string;
}

interface LegalFaqItem {
  q: string;
  a: string;
}

/** Admin descriptions are HTML; the hero subtitle needs a short plain-text version. */
function plainText(html: string, max = 220): string {
  const text = html
    .replace(/<\/(p|div|h[1-6]|li|br)>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function LegalPage({ section }: LegalPageProps) {
  const { data: livePolicy } = usePublicPolicyQuery();
  const policy = livePolicy ?? DEFAULT_POLICY_LICENSE;
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setOpenFaq(0);
  }, [section]);

  const content = buildLegalContent(section, policy);

  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-x-clip flex flex-col">
      {/* Ambient Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(1,98,253,0.08)_0%,rgba(17,181,227,0.03)_50%,transparent_70%)] blur-3xl" />
        <div className="absolute top-[42%] -right-36 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(17,181,227,0.06)_0%,transparent_70%)] blur-3xl" />
      </div>

      <PublicNavbar />

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="pt-14 pb-12 sm:pt-20 sm:pb-14 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 mb-5">
              <Link href="/" className="hover:text-blue-600 transition-colors">
                Home
              </Link>
              <span>/</span>
              <span>{content.category}</span>
              <span>/</span>
              <span className="font-bold text-blue-600">{content.shortTitle}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200/80 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 mb-5">
              {section === 'privacy' ? (
                <Lock className="h-3.5 w-3.5" />
              ) : section === 'terms' ? (
                <Scale className="h-3.5 w-3.5" />
              ) : (
                <FileText className="h-3.5 w-3.5" />
              )}
              <span>{content.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.14] max-w-4xl mx-auto mb-5">
              {content.titleLead}{' '}
              <span className="bg-gradient-to-r from-[#0162FD] via-[#11B5E3] to-[#22D6BB] bg-clip-text text-transparent">
                {content.titleAccent}
              </span>
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto mb-7">
              {content.subtitle}
            </p>

            {/* Legal Document Switcher */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-7">
              <Link
                href="/privacy-policy"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${section === 'privacy'
                  ? 'ownora-blue-gradient text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600'
                  }`}
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-condition"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${section === 'terms'
                  ? 'ownora-blue-gradient text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600'
                  }`}
              >
                Terms of Service
              </Link>
              <Link
                href="/license"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${section === 'license'
                  ? 'ownora-blue-gradient text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600'
                  }`}
              >
                Software License
              </Link>
            </div>

            {/* Trust Highlights Row */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-700">
              {content.highlights.map((item) => (
                <div key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-500 stroke-[3]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Verification & Safeguards Stage Card */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[28px] bg-white border border-slate-200 p-7 sm:p-11 shadow-[0_15px_40px_-10px_rgba(15,23,42,0.06)]">
              <div className="pb-6 mb-7 border-b border-slate-100">
                <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200/70 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                  {content.stageEyebrow}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                  Key Verification &amp; Protocol Safeguards
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {content.stageSubtitle}
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {content.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center"
                  >
                    <div className={`text-2xl font-black mb-1 ${stat.colorClass}`}>
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Deep-Dive Feature Cards */}
        <section className="py-16 bg-slate-50 border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-blue-600 mb-2">
                {content.cardsEyebrow}
              </p>
              <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-3">
                Built for Absolute Reliability
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                {content.cardsSubtitle}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {content.cards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white border border-slate-200 p-7 shadow-xs hover:border-blue-400 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/8 transition-all duration-200 flex flex-col gap-2.5"
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                    {card.tag}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ethical Standards / Code of Conduct Box */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[28px] bg-white border border-slate-200 p-7 sm:p-11 shadow-[0_15px_40px_-10px_rgba(15,23,42,0.05)]">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-600 mb-3">
                <Info className="h-3.5 w-3.5" />
                <span>{content.contextTag}</span>
              </div>

              <h2 className="text-2xl sm:text-[26px] font-extrabold text-slate-950 mb-3">
                {content.contextTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl mb-8">
                {content.contextDesc}
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                {content.contextPoints.map((pt, index) => (
                  <div key={pt.title} className="flex items-start gap-3.5">
                    <div className="h-7 w-7 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-950 mb-1">
                        {pt.title}
                      </h3>
                      <p className="text-[13px] text-slate-500 leading-relaxed">
                        {pt.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion Section */}
        <section className="py-16 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-11">
              <p className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-blue-600 mb-2">
                Commonly Asked Questions
              </p>
              <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-3">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Clear answers regarding data privacy, vault ownership, and
                account guidelines on Ownora.
              </p>
            </div>

            <div className="space-y-3.5">
              {content.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className={`rounded-2xl bg-white border transition-all overflow-hidden ${isOpen
                      ? 'border-blue-500 shadow-md shadow-blue-600/8'
                      : 'border-slate-200'
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left text-[15px] font-bold text-slate-950 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                          }`}
                      />
                    </button>

                    {isOpen ? (
                      <div className="px-6 pb-5 pt-3.5 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {faq.a}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Related Policies & Resources */}
        <section className="py-14 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-lg font-extrabold text-slate-950 mb-5">
              Related Policies &amp; Platform Guides
            </h3>

            <div className="grid md:grid-cols-3 gap-5">
              {content.related.map((rel) => (
                <Link
                  key={rel.to}
                  href={rel.to}
                  className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-xs hover:border-blue-500 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/10 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-950 group-hover:text-blue-600 transition-colors mb-2">
                      <span>{rel.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {rel.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner Section */}
        <section className="py-14 sm:py-18 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[28px] ownora-blue-gradient px-6 py-12 sm:px-12 text-center text-white shadow-2xl shadow-blue-600/25">
              <div className="h-13 w-13 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-6.5 w-6.5 text-white" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2.5">
                Keep Every Purchase &amp; Warranty Protected.
              </h2>
              <p className="text-sm sm:text-[15px] text-white/90 max-w-xl mx-auto mb-7 leading-relaxed">
                Organize receipts, track asset valuation, and get timely reminders
                before warranties or return windows expire with Ownora.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/#download"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-slate-900 transition-colors shadow-lg"
                >
                  <span>Download Ownora</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-6 py-3 text-sm font-bold text-white hover:bg-white/25 transition-colors"
                >
                  <span>Back to Home</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

function buildLegalContent(
  section: 'privacy' | 'terms' | 'license',
  policy: PolicyLicenseData,
) {
  if (section === 'privacy') {
    const cards: LegalCardItem[] = [
      {
        tag: 'DATA COLLECTION',
        title: 'What Information We Collect',
        desc: 'We collect only essential details required for your ownership vault: account profile information, purchase records, serial numbers, warranty dates, valuation notes, and receipt attachments you upload.',
      },
      {
        tag: 'NO DATA SELLING',
        title: 'Zero Commercial Exploitation',
        desc: 'We never sell, rent, monetize, or trade your personal inventory, spending history, or uploaded receipts to advertisers, data brokers, or external third parties.',
      },
      {
        tag: 'VAULT ISOLATION',
        title: 'Private Storage & Scoped Access',
        desc: 'Your personal assets, invoices, and warranty schedules remain private to your authenticated account and are never published on public pages.',
      },
      {
        tag: 'DELETION RIGHTS',
        title: 'Full Account & Data Control',
        desc: 'You can edit records, pause push alerts, or permanently delete your account and stored vault records directly from Ownora app settings or support.',
      },
    ];

    const contextPoints: LegalPointItem[] = [
      {
        title: 'Encrypted Transport & Storage',
        desc: 'All account sessions, purchase syncs, and invoice attachments are transmitted over HTTPS/TLS with role-scoped access controls.',
      },
      {
        title: 'Single-Use Verification',
        desc: 'Password recovery and verification actions rely on single-use OTP validation to protect your account against unauthorized access.',
      },
      {
        title: 'Zero Unsolicited Sharing',
        desc: 'Personal inventory totals, receipt PDFs, and seller details are never shared with third-party marketers or analytics brokers.',
      },
      {
        title: 'Transparent Policy Updates',
        desc: "Published policy updates stay synchronized across Ownora's web portal and mobile apps.",
      },
    ];

    const faqs: LegalFaqItem[] = [
      {
        q: 'How can I request complete deletion of my data?',
        a: 'You can permanently delete your account inside the Ownora mobile app settings or reach out to Appstick support (https://appstick.com.bd/) for complete account and data removal.',
      },
      {
        q: 'Does Ownora share my receipts or purchase amounts with third parties?',
        a: 'No. Your purchases, asset valuations, and uploaded receipt attachments are stored strictly for your own vault and are never sold or shared with external advertisers.',
      },
      {
        q: 'Who builds and maintains the Ownora platform?',
        a: 'Ownora is developed and powered by Appstick (https://appstick.com.bd/), following modern security and data protection practices.',
      },
    ];

    return {
      category: 'Legal & Data Privacy',
      shortTitle: 'Privacy Policy',
      badge: 'PRIVACY POLICY',
      titleLead: 'Privacy Policy &',
      titleAccent: 'Vault Data Protection',
      subtitle: plainText(policy.privacyPolicy.summary),
      highlights: policy.privacyPolicy.highlights,
      stageEyebrow: 'OWNORA SECURITY STANDARD',
      stageSubtitle:
        'Engineered with encrypted transport, scoped access controls, and strict zero-data-selling safeguards.',
      stats: [
        {
          value: '100% Private',
          label: 'Scoped Personal Vault',
          colorClass: 'text-blue-600',
        },
        {
          value: 'Zero Sale',
          label: 'No Third-Party Data Trade',
          colorClass: 'text-emerald-600',
        },
        {
          value: 'HTTPS / TLS',
          label: 'Encrypted Cloud Transport',
          colorClass: 'text-cyan-600',
        },
      ],
      cardsEyebrow: 'CORE PRIVACY SAFEGUARDS',
      cardsSubtitle:
        'Every safeguard is designed to keep your receipts, assets, and warranty documents secure under your control.',
      cards,
      contextTag: 'Ethical Standards',
      contextTitle: 'Your Ownership Privacy Comes First',
      contextDesc:
        'Your purchase history and receipts reflect personal financial and household records. Ownora treats your vault data with strict confidentiality and clear user control.',
      contextPoints,
      faqs,
      related: [
        {
          title: 'Terms of Service',
          to: '/terms-condition',
          desc: 'Read rules governing account security, authorized vault usage, and plan guidelines.',
        },
        {
          title: 'Software License',
          to: '/license',
          desc: 'Review Ownora software licensing classification and intellectual property rights.',
        },
        {
          title: 'Resale & Warranty Estimator',
          to: '/#calculator',
          desc: 'Estimate retained asset resale value and remaining warranty coverage.',
        },
      ],
    };
  }

  if (section === 'terms') {
    const cards: LegalCardItem[] = [
      {
        tag: 'AUTHORIZED USE',
        title: 'Personal & Business Vault Access',
        desc: 'Ownora provides a private purchase, asset valuation, and warranty reminder platform for authorized personal or internal business record keeping.',
      },
      {
        tag: 'ACCURATE RECORDS',
        title: 'Authentic Receipts & Ownership',
        desc: 'By creating an account, you agree to keep your login credentials secure and store only authorized purchase records, serial numbers, and legitimate receipts.',
      },
      {
        tag: 'SERVICE SCOPE',
        title: 'Tracking Platform, Not an Insurer',
        desc: 'Ownora organizes purchase timelines, depreciation estimates, and warranty alerts. Official warranty claims and returns remain governed by the seller or manufacturer.',
      },
      {
        tag: 'FAIR USE & PLANS',
        title: 'Plan Limits & Account Integrity',
        desc: 'Accounts operate within their selected plan limits (Starter Free or Ownora Pro) and fair-use policies. Abusive scraping or unauthorized access attempts may result in suspension.',
      },
    ];

    const contextPoints: LegalPointItem[] = [
      {
        title: 'Credential Responsibility',
        desc: 'Account holders are responsible for keeping passwords confidential and signing out from shared devices.',
      },
      {
        title: 'Lawful Content Only',
        desc: 'Uploaded invoice PDFs, photos, and warranty records must be lawful and belong to purchases you are authorized to store.',
      },
      {
        title: 'Subscription & Trial Clarity',
        desc: 'Pro trial durations, renewal periods, and asset quotas apply according to the active plan displayed during enrollment.',
      },
      {
        title: 'Policy Updates & Support',
        desc: 'Continued use after published updates constitutes acceptance of the revised Terms of Service.',
      },
    ];

    const faqs: LegalFaqItem[] = [
      {
        q: 'What happens to my records if my Pro subscription expires?',
        a: 'Your previously saved purchase and warranty history stays intact. Account limits simply adjust back to the Starter Free tier until you renew.',
      },
      {
        q: 'Can I track both personal and business purchases?',
        a: 'Yes. You can organize authorized personal or business equipment, serial numbers, and invoices across USD, EUR, GBP, and BDT.',
      },
      {
        q: 'How do I report an issue or ask questions about these terms?',
        a: 'Contact Appstick support via https://appstick.com.bd/ with your account email and details so our team can assist.',
      },
    ];

    return {
      category: 'Terms of Service',
      shortTitle: 'Terms of Service',
      badge: 'TERMS OF SERVICE',
      titleLead: 'Terms of Service &',
      titleAccent: 'Platform Guidelines',
      subtitle: plainText(policy.termsOfService.summary),
      highlights: policy.termsOfService.highlights,
      stageEyebrow: 'OWNORA PLATFORM STANDARD',
      stageSubtitle:
        'Clear rules for secure account access, plan quotas, and reliable purchase & warranty tracking.',
      stats: [
        {
          value: 'Fair Use',
          label: 'Transparent Plan Guidelines',
          colorClass: 'text-blue-600',
        },
        {
          value: '150+ Currencies',
          label: 'Every major currency',
          colorClass: 'text-emerald-600',
        },
        {
          value: 'Verified Access',
          label: 'Protected User Accounts',
          colorClass: 'text-cyan-600',
        },
      ],
      cardsEyebrow: 'CORE USAGE GUIDELINES',
      cardsSubtitle:
        'Every guideline is structured to protect account integrity while giving you full clarity on how Ownora works.',
      cards,
      contextTag: 'Code of Conduct',
      contextTitle: 'Maintaining a Reliable Ownership Vault',
      contextDesc:
        'By accessing Ownora on mobile or web, you agree to use the service responsibly and respect intellectual property, security controls, and plan boundaries.',
      contextPoints,
      faqs,
      related: [
        {
          title: 'Privacy Policy',
          to: '/privacy-policy',
          desc: 'Learn how Ownora protects your inventory, receipts, and account credentials.',
        },
        {
          title: 'Software License',
          to: '/license',
          desc: 'Review Ownora software licensing classification and intellectual property rights.',
        },
        {
          title: 'How Ownora Works',
          to: '/#workflow',
          desc: 'See the 3-step workflow for logging purchases, valuations, and warranty alerts.',
        },
      ],
    };
  }

  // Software License
  const cards: LegalCardItem[] = [
    {
      tag: 'LICENSE TYPE',
      title: `${policy.license.title} (${policy.license.licenseType})`,
      desc: policy.license.copyright,
    },
    {
      tag: 'GRANT OF USE',
      title: 'Authorized Platform Access',
      desc: 'You are granted a non-exclusive, non-transferable right to access and use Ownora services strictly in accordance with your active account plan.',
    },
    {
      tag: 'RESTRICTIONS',
      title: 'Brand & Software Protection',
      desc: 'Unauthorized redistribution, scraping, reverse engineering, or commercial rebranding of Ownora software, trademarks, or assets is prohibited.',
    },
    {
      tag: 'UPDATES & CONTINUITY',
      title: 'Continuous Platform Improvements',
      desc: 'Feature enhancements, security updates, and policy revisions delivered to Ownora remain covered under this software license.',
    },
  ];

  const contextPoints: LegalPointItem[] = [
    {
      title: 'Ownership of User Records',
      desc: 'You retain full rights to the purchase receipts, invoices, and asset details you store in your personal vault.',
    },
    {
      title: 'Proprietary Platform IP',
      desc: 'The Ownora application code, visual system, and brand marks remain proprietary property powered by Appstick.',
    },
    {
      title: 'Third-Party Libraries',
      desc: 'Open-source dependencies used within Ownora remain subject to their respective permissive software licenses.',
    },
    {
      title: 'Commercial Inquiries',
      desc: 'Written authorization from Appstick is required for any institutional licensing or enterprise deployment.',
    },
  ];

  const faqs: LegalFaqItem[] = [
    {
      q: 'Do I keep ownership of the receipts and data I upload?',
      a: 'Yes. Your uploaded receipts, serial numbers, and purchase records belong to you; Ownora only hosts them to power your vault.',
    },
    {
      q: 'Can third parties redistribute or white-label Ownora?',
      a: `No. Ownora is distributed under a ${policy.license.licenseType} license and requires written permission for commercial redistribution.`,
    },
  ];

  return {
    category: 'Legal & Licensing',
    shortTitle: 'Software License',
    badge: 'SOFTWARE LICENSE',
    titleLead: 'Software License &',
    titleAccent: 'Ownership Rights',
    subtitle: policy.license.copyright,
    highlights: [
      `${policy.license.licenseType} Software License`,
      'Full User Ownership of Receipts',
      'Powered by Appstick',
    ],
    stageEyebrow: 'OWNORA LICENSE STANDARD',
    stageSubtitle:
      'Licensing terms governing the Ownora web and mobile applications.',
    stats: [
      {
        value: policy.license.licenseType,
        label: 'License Classification',
        colorClass: 'text-blue-600',
      },
      {
        value: 'Your Data',
        label: 'Full Receipt Ownership',
        colorClass: 'text-emerald-600',
      },
      {
        value: 'Appstick',
        label: 'Built & Maintained By',
        colorClass: 'text-cyan-600',
      },
    ],
    cardsEyebrow: 'LICENSE TERMS OVERVIEW',
    cardsSubtitle:
      'Clear separation between your personal vault records and proprietary Ownora platform software.',
    cards,
    contextTag: 'Intellectual Property',
    contextTitle: 'Clear Rights for Users and Platform',
    contextDesc:
      'Ownora ensures your uploaded documents remain yours while protecting the integrity of the platform software and brand.',
    contextPoints,
    faqs,
    related: [
      {
        title: 'Privacy Policy',
        to: '/privacy-policy',
        desc: 'Learn how Ownora protects your inventory, receipts, and account credentials.',
      },
      {
        title: 'Terms of Service',
        to: '/terms-condition',
        desc: 'Read rules governing account security, authorized vault usage, and plan guidelines.',
      },
      {
        title: 'Resale & Warranty Estimator',
        to: '/#calculator',
        desc: 'Estimate retained asset resale value and remaining warranty coverage.',
      },
    ],
  };
}
