'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  Coins,
  Facebook,
  FileText,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Save,
  Search,
  Smartphone,
  Twitter,
  Type,
} from 'lucide-react';
import {
  CommonFormField,
  CommonInput,
  CommonTextarea,
  ImageUpload,
  PageHeader,
  SearchableSelect,
} from '../../components/common';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { currencySymbol, listCurrencies } from '../../lib/currency';
import { DEFAULT_SITE_SETTINGS } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type { SiteSettingsData } from '../../lib/types';

const ICON = 'h-4 w-4';

function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Globe;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
      <div className="flex items-center gap-2.5 px-5 sm:px-6 py-4 border-b border-slate-100">
        <Icon className="h-4.5 w-4.5 text-blue-600" />
        <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

const currencyOptions = listCurrencies().map((c) => ({
  value: c.code,
  label: `${c.code} — ${c.name}`,
  keywords: `${c.name} ${c.symbol}`,
  hint: c.symbol,
}));

export function GeneralSettingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [errors, setErrors] = useState<Partial<Record<keyof SiteSettingsData, string>>>({});

  const { data, isPending, error: loadError } = useQuery({
    queryKey: queryKeys.siteSettings,
    queryFn: () => adminApi.getSiteSettings(),
  });

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  useEffect(() => {
    if (loadError) {
      toast.error(
        loadError instanceof ApiError
          ? loadError.message
          : 'Failed to load general settings.',
      );
    }
  }, [loadError, toast]);

  const saveMutation = useMutation({
    mutationFn: (payload: SiteSettingsData) => adminApi.updateSiteSettings(payload),
    onSuccess: (res) => {
      setForm(res.data);
      queryClient.setQueryData(queryKeys.siteSettings, res.data);
      void queryClient.invalidateQueries({ queryKey: queryKeys.publicSite });
      setErrors({});
      toast.success(res.msg);
    },
    onError: (err) => {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        setErrors(err.fieldErrors as typeof errors);
      } else {
        toast.error(
          err instanceof ApiError ? err.message : 'Failed to update settings.',
        );
      }
    },
  });

  const set =
    (key: keyof SiteSettingsData) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setForm((p) => ({ ...p, [key]: e.target.value }));
      setErrors((p) => ({ ...p, [key]: undefined }));
    };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.siteName.trim()) next.siteName = 'Site name is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    saveMutation.mutate(form);
  };

  const field = (
    key: keyof SiteSettingsData,
    label: string,
    icon: React.ReactNode,
    opts: { required?: boolean; type?: string; placeholder?: string; hint?: string } = {},
  ) => (
    <CommonFormField
      label={label}
      required={opts.required}
      error={errors[key]}
      hint={opts.hint}
    >
      <CommonInput
        type={opts.type ?? 'text'}
        value={form[key]}
        onChange={set(key)}
        invalid={Boolean(errors[key])}
        placeholder={opts.placeholder}
        leftIcon={icon}
      />
    </CommonFormField>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <PageHeader
        icon={Building2}
        title="General Settings"
        subtitle="Site identity, contact details and links shown on the landing page, footer and emails."
      />

      <SectionCard icon={Building2} title="Site Logo">
        <ImageUpload
          value={form.siteLogo}
          onChange={(url) => setForm((p) => ({ ...p, siteLogo: url }))}
          onDeleted={() => setForm((p) => ({ ...p, siteLogo: '' }))}
          error={errors.siteLogo}
        />
        <p className="mt-2 text-[11px] text-slate-400">
          JPG, PNG or WEBP, up to 1 MB. Shown in the navbar, footer and admin
          sidebar. Remember to save after uploading.
        </p>
      </SectionCard>

      <SectionCard icon={Coins} title="Currency">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <CommonFormField
            label="Default Currency"
            error={errors.currencyCode}
            hint="Default for new user accounts and money shown across the platform."
          >
            <SearchableSelect
              value={form.currencyCode}
              onChange={(code) => {
                setForm((p) => ({ ...p, currencyCode: code }));
                setErrors((p) => ({ ...p, currencyCode: undefined }));
              }}
              options={currencyOptions}
              placeholder="Select currency"
              searchPlaceholder="Search by code, name or symbol..."
              invalid={Boolean(errors.currencyCode)}
              leftIcon={<Coins className={ICON} />}
            />
          </CommonFormField>
          <CommonFormField label="Currency Symbol">
            <CommonInput
              value={currencySymbol(form.currencyCode)}
              readOnly
              leftIcon={<Type className={ICON} />}
              className="cursor-default"
            />
          </CommonFormField>
        </div>
      </SectionCard>

      <SectionCard icon={Search} title="Favicon & SEO (Browser Tab)">
        <div className="space-y-5">
          <CommonFormField
            label="Favicon"
            error={errors.siteFavicon}
            hint="Small square icon shown in the browser tab (PNG recommended, 1 MB max)."
          >
            <ImageUpload
              value={form.siteFavicon}
              onChange={(url) => setForm((p) => ({ ...p, siteFavicon: url }))}
              onDeleted={() => setForm((p) => ({ ...p, siteFavicon: '' }))}
              error={errors.siteFavicon}
            />
          </CommonFormField>

          <CommonFormField
            label="Meta Title"
            error={errors.metaTitle}
            rightLabel={`${form.metaTitle.length}/70`}
            hint="Page title shown in the browser tab and search results."
          >
            <CommonInput
              value={form.metaTitle}
              onChange={set('metaTitle')}
              invalid={Boolean(errors.metaTitle)}
              maxLength={70}
              leftIcon={<Type className={ICON} />}
            />
          </CommonFormField>

          <CommonFormField
            label="Meta Description"
            error={errors.metaDescription}
            rightLabel={`${form.metaDescription.length}/320`}
            hint="Short summary shown under the title in search results."
          >
            <CommonTextarea
              rows={3}
              value={form.metaDescription}
              onChange={set('metaDescription')}
              invalid={Boolean(errors.metaDescription)}
              maxLength={320}
            />
          </CommonFormField>
        </div>
      </SectionCard>

      <SectionCard icon={Globe} title="Application & Contact Details">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {field('siteName', 'Site Name', <Type className={ICON} />, { required: true })}
          {field('siteTagline', 'Tagline', <FileText className={ICON} />, {
            hint: 'Short line shown under the logo.',
          })}
          {field('siteEmail', 'Contact Email', <Mail className={ICON} />, {
            type: 'email',
            placeholder: 'support@example.com',
          })}
          {field('sitePhone', 'Contact Phone', <Phone className={ICON} />, {
            placeholder: '+8801XXXXXXXXX',
            hint: 'Also used for the WhatsApp link.',
          })}
          {field('siteAddress', 'Physical Address', <MapPin className={ICON} />)}
          {field('clientSideUrl', 'Website URL', <Globe className={ICON} />, {
            placeholder: 'https://ownora.app',
          })}
          {field('siteFooter', 'Footer Text', <FileText className={ICON} />, {
            placeholder: '© 2026 Ownora. All rights reserved.',
          })}
        </div>
        <CommonFormField
          label="Site Description"
          error={errors.siteDescription}
          className="mt-5"
        >
          <CommonTextarea
            rows={3}
            value={form.siteDescription}
            onChange={set('siteDescription')}
            invalid={Boolean(errors.siteDescription)}
          />
        </CommonFormField>
      </SectionCard>

      <SectionCard icon={Smartphone} title="Social & App Store Links">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {field('facebookUrl', 'Facebook', <Facebook className={ICON} />, {
            placeholder: 'https://facebook.com/...',
          })}
          {field('twitterUrl', 'X (Twitter)', <Twitter className={ICON} />, {
            placeholder: 'https://x.com/...',
          })}
          {field('instagramUrl', 'Instagram', <Instagram className={ICON} />, {
            placeholder: 'https://instagram.com/...',
          })}
          {field('linkedinUrl', 'LinkedIn', <Linkedin className={ICON} />, {
            placeholder: 'https://linkedin.com/...',
          })}
          {field('googlePlayUrl', 'Google Play Link', <Smartphone className={ICON} />, {
            placeholder: 'https://play.google.com/store/apps/details?id=...',
          })}
          {field('appStoreUrl', 'App Store Link', <Smartphone className={ICON} />, {
            placeholder: 'https://apps.apple.com/...',
          })}
        </div>
      </SectionCard>

      <button
        type="submit"
        disabled={saveMutation.isPending || isPending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl ownora-blue-gradient px-5 py-3 text-sm font-semibold text-white shadow-sm cursor-pointer disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        {saveMutation.isPending ? 'Saving...' : 'Save Settings'}
      </button>
    </form>
  );
}
