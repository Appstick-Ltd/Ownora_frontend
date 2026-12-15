'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, KeyRound, Mail, Send, ShieldCheck, User } from 'lucide-react';
import {
  CommonFormField,
  CommonInput,
  PageHeader,
} from '../../components/common';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { queryKeys } from '../../lib/queries';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function EmailSettingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: queryKeys.emailSettings,
    queryFn: () => adminApi.getEmailSettings(),
  });
  const settings = settingsQuery.data;

  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [testTo, setTestTo] = useState('');

  useEffect(() => {
    if (settings) {
      setFromName(settings.fromName);
      setFromEmail(settings.fromEmail);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: () =>
      adminApi.updateEmailSettings({
        apiKey: apiKey.trim() || undefined,
        fromName: fromName.trim(),
        fromEmail: fromEmail.trim().toLowerCase(),
      }),
    onSuccess: async (msg) => {
      toast.success(msg);
      setApiKey('');
      setShowKey(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.emailSettings });
    },
    onError: (err) =>
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to save email settings.',
      ),
  });

  const testMutation = useMutation({
    mutationFn: () => adminApi.sendTestEmail(testTo.trim().toLowerCase()),
    onSuccess: (res) =>
      res.sent ? toast.success(res.message) : toast.error(res.message),
    onError: (err) =>
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to send test email.',
      ),
  });

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!settings?.hasApiKey && !apiKey.trim()) {
      next.apiKey = 'Enter your Brevo API key.';
    }
    if (!fromName.trim()) next.fromName = 'Enter the sender name.';
    if (!EMAIL_RE.test(fromEmail.trim())) {
      next.fromEmail = 'Enter a valid sender email.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    saveMutation.mutate();
  };

  const handleTest = (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(testTo.trim())) {
      toast.error('Enter a valid email address for the test.');
      return;
    }
    testMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Email Settings"
        subtitle={
          <>
            Connect Brevo to send verification codes and notification emails.
            Settings saved here are used right away, no .env change or restart
            needed.
          </>
        }
      />

      <form
        onSubmit={handleSave}
        noValidate
        className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-2xs space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 flex items-center justify-center">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-950">
                Brevo Connection
              </h2>
              <p className="text-xs text-slate-500">
                {settings?.updatedAt
                  ? `Last saved ${formatDate(settings.updatedAt, true)}`
                  : settings?.hasApiKey
                    ? 'Using the key from the server environment'
                    : 'Not connected yet'}
              </p>
            </div>
          </div>
          {settings ? (
            <StatusBadge
              label={settings.isConfigured ? 'Connected' : 'Not configured'}
              tone={settings.isConfigured ? 'emerald' : 'amber'}
            />
          ) : null}
        </div>

        <CommonFormField
          label="Brevo API Key"
          error={errors.apiKey}
          hint={
            settings?.hasApiKey
              ? `Saved key: ${settings.apiKeyMasked}. Leave this empty to keep it.`
              : 'Create it in Brevo → SMTP & API → API Keys.'
          }
        >
          <div className="relative">
            <CommonInput
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={
                settings?.hasApiKey ? 'Enter a new key to replace it' : 'xkeysib-...'
              }
              autoComplete="off"
              leftIcon={<KeyRound className="h-4 w-4" />}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Hide key' : 'Show key'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </CommonFormField>

        <div className="grid sm:grid-cols-2 gap-4">
          <CommonFormField label="Sender Name" error={errors.fromName}>
            <CommonInput
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Ownora"
              leftIcon={<User className="h-4 w-4" />}
              maxLength={100}
            />
          </CommonFormField>
          <CommonFormField
            label="Sender Email"
            error={errors.fromEmail}
            hint="Must be a verified sender in your Brevo account."
          >
            <CommonInput
              type="email"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              placeholder="no-reply@yourdomain.com"
              leftIcon={<Mail className="h-4 w-4" />}
            />
          </CommonFormField>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            The API key is stored encrypted and is never shown again.
          </p>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <form
        onSubmit={handleTest}
        noValidate
        className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-2xs space-y-4"
      >
        <div>
          <h2 className="text-base font-extrabold text-slate-950">
            Send a Test Email
          </h2>
          <p className="text-xs text-slate-500">
            Save your settings first, then check that an email really arrives.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <CommonInput
              type="email"
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
            />
          </div>
          <button
            type="submit"
            disabled={testMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {testMutation.isPending ? 'Sending...' : 'Send Test'}
          </button>
        </div>
      </form>
    </div>
  );
}
