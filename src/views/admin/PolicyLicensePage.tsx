'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Plus, RefreshCw, Save, Shield, X } from 'lucide-react';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { DEFAULT_POLICY_LICENSE } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type { PolicyLicenseData, PolicySection } from '../../lib/types';

export function PolicyLicensePage({ embedded = false }: { embedded?: boolean }) {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [data, setData] = useState<PolicyLicenseData>(DEFAULT_POLICY_LICENSE);
  const [privacyBullet, setPrivacyBullet] = useState('');
  const [termsBullet, setTermsBullet] = useState('');

  const {
    data: livePolicy,
    isPending,
    isFetching,
    error: policyError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.policy,
    queryFn: () => adminApi.getPolicyLicense(),
  });

  useEffect(() => {
    if (livePolicy) setData(livePolicy);
  }, [livePolicy]);

  useEffect(() => {
    if (policyError) {
      toast.error(
        policyError instanceof ApiError
          ? policyError.message
          : 'Failed to load policy & license settings.',
      );
    }
  }, [policyError, toast]);

  const saveMutation = useMutation({
    mutationFn: (payload: {
      version: string;
      privacyPolicy: PolicyLicenseData['privacyPolicy'];
      termsOfService: PolicyLicenseData['termsOfService'];
      license: PolicyLicenseData['license'];
    }) => adminApi.updatePolicyLicense(payload),
    onSuccess: (res) => {
      setData(res.data);
      queryClient.setQueryData(queryKeys.policy, res.data);
      void queryClient.invalidateQueries({ queryKey: queryKeys.publicPolicy });
      toast.success(res.msg);
    },
    onError: (err) => {
      const f = err instanceof ApiError ? err.fieldErrors : {};
      const mapped: Record<string, string> = {};
      const set = (key: string, ...apiKeys: string[]) => {
        const hit = apiKeys.map((k) => f[k]).find(Boolean);
        if (hit) mapped[key] = hit;
      };
      set('version', 'version');
      set('licenseType', 'license.licenseType', 'licenseType');
      set('privacyTitle', 'privacyPolicy.title');
      set('privacySummary', 'privacyPolicy.summary');
      set('termsTitle', 'termsOfService.title');
      set('termsSummary', 'termsOfService.summary');
      set('licenseTitle', 'license.title');
      set('copyright', 'license.copyright', 'copyright');
      setErrors(mapped);
      if (Object.keys(mapped).length === 0) {
        toast.error(
          err instanceof ApiError
            ? err.message
            : 'Failed to update policy & license.',
        );
      }
    },
  });

  const loading = isPending || isFetching;
  const saving = saveMutation.isPending;
  const loadPolicy = () => {
    void refetch();
  };

  const updateSection = (
    key: 'privacyPolicy' | 'termsOfService',
    patch: Partial<PolicySection>,
  ) => {
    setData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...patch,
      },
    }));
  };

  const [errors, setErrors] = useState<Record<string, string>>({});
  const clearErr = (key: string) =>
    setErrors((p) => {
      if (!p[key]) return p;
      const { [key]: _removed, ...rest } = p;
      return rest;
    });
  const border = (key: string) =>
    errors[key] ? 'border-red-500 bg-red-50/40' : 'border-slate-200';
  const fieldErr = (key: string) =>
    errors[key] ? (
      <p className="mt-1 text-[11px] font-medium text-red-600">{errors[key]}</p>
    ) : null;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    // Sent to the API as-is; its validation errors show under the fields.
    setErrors({});

    saveMutation.mutate({
      version: data.version.trim(),
      privacyPolicy: data.privacyPolicy,
      termsOfService: data.termsOfService,
      license: data.license,
    });
  };

  return (
    <div className="space-y-6">
      {!embedded ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
              Policy, Terms &amp; License
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Changes published here immediately reflect inside the Ownora mobile app.
            </p>
          </div>

          <button
            type="button"
            onClick={loadPolicy}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Reload
          </button>
        </div>
      ) : null}

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Form Editor */}
        <form
          onSubmit={handleSave}
          noValidate
          className="xl:col-span-7 space-y-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Version *
              </label>
              <input
                type="text"
                value={data.version}
                onChange={(e) => {
                  clearErr('version');
                  setData((prev) => ({ ...prev, version: e.target.value }));
                }}
                placeholder="1.1.0"
                className={`w-full rounded-xl border px-3 py-2 text-sm font-mono focus:outline-none ${border('version')}`}
              />
              {fieldErr('version')}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                License Type *
              </label>
              <input
                type="text"
                value={data.license.licenseType}
                onChange={(e) => {
                  clearErr('licenseType');
                  setData((prev) => ({
                    ...prev,
                    license: { ...prev.license, licenseType: e.target.value },
                  }));
                }}
                placeholder="Proprietary"
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none ${border('licenseType')}`}
              />
              {fieldErr('licenseType')}
            </div>
          </div>

          {/* Privacy Policy */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Privacy Policy</h2>
            <input
              type="text"
              value={data.privacyPolicy.title}
              onChange={(e) => {
                clearErr('privacyTitle');
                updateSection('privacyPolicy', { title: e.target.value });
              }}
              className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${border('privacyTitle')}`}
              placeholder="Privacy Policy"
            />
            {fieldErr('privacyTitle')}
            <textarea
              rows={3}
              value={data.privacyPolicy.summary}
              onChange={(e) => {
                clearErr('privacySummary');
                updateSection('privacyPolicy', { summary: e.target.value });
              }}
              className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${border('privacySummary')}`}
            />
            {fieldErr('privacySummary')}
            <div className="flex gap-2">
              <input
                type="text"
                value={privacyBullet}
                onChange={(e) => setPrivacyBullet(e.target.value)}
                placeholder="Add highlight bullet..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  const t = privacyBullet.trim();
                  if (!t) return;
                  updateSection('privacyPolicy', {
                    highlights: [...data.privacyPolicy.highlights, t],
                  });
                  setPrivacyBullet('');
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.privacyPolicy.highlights.map((h, i) => (
                <span
                  key={`${h}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {h}
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('privacyPolicy', {
                        highlights: data.privacyPolicy.highlights.filter(
                          (_, idx) => idx !== i,
                        ),
                      })
                    }
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Terms of Service */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Terms of Service
            </h2>
            <input
              type="text"
              value={data.termsOfService.title}
              onChange={(e) => {
                clearErr('termsTitle');
                updateSection('termsOfService', { title: e.target.value });
              }}
              className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${border('termsTitle')}`}
              placeholder="Terms of Service"
            />
            {fieldErr('termsTitle')}
            <textarea
              rows={3}
              value={data.termsOfService.summary}
              onChange={(e) => {
                clearErr('termsSummary');
                updateSection('termsOfService', { summary: e.target.value });
              }}
              className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${border('termsSummary')}`}
            />
            {fieldErr('termsSummary')}
            <div className="flex gap-2">
              <input
                type="text"
                value={termsBullet}
                onChange={(e) => setTermsBullet(e.target.value)}
                placeholder="Add highlight bullet..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  const t = termsBullet.trim();
                  if (!t) return;
                  updateSection('termsOfService', {
                    highlights: [...data.termsOfService.highlights, t],
                  });
                  setTermsBullet('');
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.termsOfService.highlights.map((h, i) => (
                <span
                  key={`${h}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {h}
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('termsOfService', {
                        highlights: data.termsOfService.highlights.filter(
                          (_, idx) => idx !== i,
                        ),
                      })
                    }
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* License Section */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Software License
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  value={data.license.title}
                  onChange={(e) => {
                    clearErr('licenseTitle');
                    setData((prev) => ({
                      ...prev,
                      license: { ...prev.license, title: e.target.value },
                    }));
                  }}
                  placeholder="Software License"
                  className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${border('licenseTitle')}`}
                />
                {fieldErr('licenseTitle')}
              </div>
              <div>
                <input
                  type="text"
                  value={data.license.copyright}
                  onChange={(e) => {
                    clearErr('copyright');
                    setData((prev) => ({
                      ...prev,
                      license: { ...prev.license, copyright: e.target.value },
                    }));
                  }}
                  placeholder="© 2026 Ownora. All rights reserved."
                  className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${border('copyright')}`}
                />
                {fieldErr('copyright')}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Publishing...' : 'Publish Updates'}
            </button>
          </div>
        </form>

        {/* Live Mobile App Preview */}
        <div className="xl:col-span-5 rounded-2xl bg-slate-950 text-white p-6 space-y-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <Shield className="h-4 w-4" />
              <span>Live Mobile Preview</span>
            </div>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300 font-mono">
              v{data.version}
            </span>
          </div>

          {[data.privacyPolicy, data.termsOfService].map((sec) => (
            <div
              key={sec.title}
              className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-2"
            >
              <h3 className="font-bold text-sm text-white">{sec.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {sec.summary}
              </p>
              <ul className="pt-1 space-y-1">
                {sec.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs text-slate-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-1">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">
                {data.license.title}
              </h3>
              <span className="text-[11px] font-semibold text-blue-400">
                {data.license.licenseType}
              </span>
            </div>
            <p className="text-xs text-slate-400">{data.license.copyright}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
