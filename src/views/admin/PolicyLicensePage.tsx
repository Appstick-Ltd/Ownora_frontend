'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, RefreshCw, Save, Shield } from 'lucide-react';
import { PageHeader } from '../../components/common';
import { RichTextEditor } from '../../components/RichTextEditor';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { DEFAULT_POLICY_LICENSE } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type { PolicyLicenseData, PolicySection } from '../../lib/types';

export function PolicyLicensePage({ embedded = false }: { embedded?: boolean }) {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [data, setData] = useState<PolicyLicenseData>(DEFAULT_POLICY_LICENSE);
  const [activeTab, setActiveTab] = useState<'privacyPolicy' | 'termsOfService'>('privacyPolicy');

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

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    saveMutation.mutate({
      version: data.version.trim(),
      privacyPolicy: data.privacyPolicy,
      termsOfService: data.termsOfService,
      license: data.license,
    });
  };

  const TABS = [
    { key: 'privacyPolicy' as const, label: 'Privacy & Policy', icon: Shield, errKey: 'privacySummary' },
    { key: 'termsOfService' as const, label: 'Terms & Condition', icon: FileText, errKey: 'termsSummary' },
  ];
  const current = data[activeTab];
  const currentErrKey = activeTab === 'privacyPolicy' ? 'privacySummary' : 'termsSummary';

  return (
    <div className="space-y-6">
      {!embedded ? (
        <PageHeader
          title="Policy & Terms"
          subtitle="Changes published here immediately reflect inside the Ownora mobile app."
          actions={
            <button
              type="button"
              onClick={loadPolicy}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Reload
            </button>
          }
        />
      ) : null}

      <div className="grid lg:grid-cols-[280px_1fr] gap-6 items-start">
        {/* Tabs */}
        <div className="space-y-3">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'bg-white border-slate-200 text-blue-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Editor */}
        <form
          onSubmit={handleSave}
          noValidate
          className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4"
        >
          <h2 className="text-lg font-extrabold text-slate-950">
            {activeTab === 'privacyPolicy' ? 'Privacy Policy' : 'Terms & Condition'}
          </h2>

          <div>
            <label className="block text-sm text-slate-700 mb-2">
              <span className="text-red-500">*</span> Description
            </label>
            <RichTextEditor
              key={activeTab}
              value={current.summary}
              invalid={!!errors[currentErrKey]}
              onChange={(html) => {
                setErrors((p) => {
                  if (!p[currentErrKey]) return p;
                  const { [currentErrKey]: _r, ...rest } = p;
                  return rest;
                });
                updateSection(activeTab, { summary: html });
              }}
            />
            {errors[currentErrKey] ? (
              <p className="mt-1 text-[11px] font-medium text-red-600">
                {errors[currentErrKey]}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  );
}
