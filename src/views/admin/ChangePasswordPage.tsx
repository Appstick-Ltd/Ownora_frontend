'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { CommonFormField, CommonInput } from '../../components/common';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';

export function ChangePasswordPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const passwordMutation = useMutation({
    mutationFn: (payload: {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    }) => adminApi.changeAdminPassword(payload),
    onSuccess: (msg) => {
      toast.success(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to change password.',
      );
    },
  });

  const hasMinLength = newPassword.length >= 8;
  const hasMixedCaseOrDigit =
    /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword);
  const passwordsMatch =
    Boolean(newPassword) && newPassword === confirmPassword;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (!hasMinLength) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Confirm password does not match.');
      return;
    }
    passwordMutation.mutate({
      currentPassword,
      newPassword,
      confirmPassword,
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Change Password
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Keep your Super Admin account protected by updating your password
            regularly.
          </p>
        </div>

        <Link
          href="/admin/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-[#0162FD] transition-colors self-start sm:self-auto"
        >
          <UserCog className="h-3.5 w-3.5" />
          <span>Profile Settings</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Security Summary & Rules Card */}
        <div className="lg:col-span-4 ownora-card p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-blue-50 text-[#0162FD] flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {user?.name || 'Super Admin'}
              </p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Password Guidelines
            </p>
            <ul className="space-y-2.5 text-xs">
              <li
                className={`flex items-center gap-2 ${
                  hasMinLength ? 'text-emerald-700 font-semibold' : 'text-slate-600'
                }`}
              >
                {hasMinLength ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300 shrink-0" />
                )}
                <span>At least 8 characters</span>
              </li>
              <li
                className={`flex items-center gap-2 ${
                  hasMixedCaseOrDigit
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-600'
                }`}
              >
                {hasMixedCaseOrDigit ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300 shrink-0" />
                )}
                <span>Include uppercase letter &amp; number</span>
              </li>
              <li
                className={`flex items-center gap-2 ${
                  passwordsMatch
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-600'
                }`}
              >
                {passwordsMatch ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300 shrink-0" />
                )}
                <span>New &amp; confirm password match</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Password Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 ownora-card p-6 sm:p-8 space-y-5"
        >
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">
              Password Credentials
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter your existing password before setting a new one.
            </p>
          </div>

          <CommonFormField label="Current Password" required>
            <CommonInput
              type={showCurrent ? 'text' : 'password'}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              leftIcon={<Lock className="h-4 w-4" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle current password visibility"
                >
                  {showCurrent ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
            />
          </CommonFormField>

          <div className="grid sm:grid-cols-2 gap-4">
            <CommonFormField
              label="New Password"
              required
              hint="Minimum 8 characters"
            >
              <CommonInput
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                leftIcon={<KeyRound className="h-4 w-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowNew((prev) => !prev)}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle new password visibility"
                  >
                    {showNew ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />
            </CommonFormField>

            <CommonFormField label="Confirm New Password" required>
              <CommonInput
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                leftIcon={<KeyRound className="h-4 w-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />
            </CommonFormField>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
              }}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={passwordMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              {passwordMutation.isPending ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
