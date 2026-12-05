import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, Shield } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { adminApi } from '../../lib/api';
import { DEFAULT_POLICY_LICENSE } from '../../lib/format';
import type { PolicyLicenseData } from '../../lib/types';

interface LegalPageProps {
  section: 'privacy' | 'terms' | 'license';
}

export function LegalPage({ section }: LegalPageProps) {
  const [policy, setPolicy] = useState<PolicyLicenseData>(DEFAULT_POLICY_LICENSE);

  useEffect(() => {
    let mounted = true;
    adminApi.tryFetchPolicyWithSession().then((live) => {
      if (mounted && live) setPolicy(live);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo to="/" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Shield className="h-4 w-4" />
            <span>Version {policy.version}</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Link
              to="/privacy"
              className={`px-3 py-1.5 rounded-lg ${
                section === 'privacy'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className={`px-3 py-1.5 rounded-lg ${
                section === 'terms'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              Terms
            </Link>
            <Link
              to="/license"
              className={`px-3 py-1.5 rounded-lg ${
                section === 'license'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              License
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-xs space-y-6">
          {section === 'license' ? (
            <>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {policy.license.title}
                  </h1>
                  <p className="text-xs font-medium text-slate-500">
                    License Type: {policy.license.licenseType}
                  </p>
                </div>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {policy.license.copyright}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {section === 'privacy'
                  ? policy.privacyPolicy.title
                  : policy.termsOfService.title}
              </h1>
              <p className="text-slate-600 leading-relaxed">
                {section === 'privacy'
                  ? policy.privacyPolicy.summary
                  : policy.termsOfService.summary}
              </p>
              <div className="pt-2 space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Key Highlights
                </h2>
                <ul className="space-y-2.5">
                  {(section === 'privacy'
                    ? policy.privacyPolicy.highlights
                    : policy.termsOfService.highlights
                  ).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-slate-700">
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
