'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import {
  Camera,
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  Save,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import {
  CommonFormField,
  CommonInput,
  CommonSelect,
} from '../../components/common';
import { useToast } from '../../components/Toast';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { formatDate } from '../../lib/format';

function compressImageToDataUrl(file: File, maxSize = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currency, setCurrency] = useState(user?.currency || 'USD');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setCurrency(user.currency || 'USD');
    setAvatarUrl(user.avatar || '');
  }, [user]);

  const profileMutation = useMutation({
    mutationFn: (payload: {
      name?: string;
      phone?: string;
      currency?: string;
      avatar?: string | null;
    }) => updateProfile(payload),
    onSuccess: (msg) => {
      toast.success(msg);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to update profile.',
      );
    },
  });

  if (!user) return null;

  const displayName = name.trim() || user.name || 'Super Admin';
  const initial = displayName.charAt(0).toUpperCase();
  const previewAvatar = avatarUrl.trim();

  const handleImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose a valid PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be under 5 MB.');
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      setAvatarUrl(compressed);
      toast.info('Photo ready — click Save Changes to update your profile.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not process image.',
      );
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }
    profileMutation.mutate({
      name: trimmedName,
      phone: phone.trim() || undefined,
      currency: currency.trim().toUpperCase() || 'USD',
      avatar: avatarUrl.trim() || null,
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleImagePick}
        className="hidden"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Profile Settings
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Update your personal details, phone number, profile photo, and
            preferred currency.
          </p>
        </div>

        <Link
          href="/admin/change-password"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-[#0162FD] transition-colors self-start sm:self-auto"
        >
          <KeyRound className="h-3.5 w-3.5" />
          <span>Change Password</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Profile Summary Card */}
        <div className="lg:col-span-4 ownora-card overflow-hidden">
          <div className="h-24 ownora-gradient" />
          <div className="px-6 pb-6 -mt-10">
            <div className="relative inline-flex rounded-full bg-white p-1">
              {previewAvatar ? (
                <img
                  src={previewAvatar}
                  alt={displayName}
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-[#11B5E3]/40 bg-white"
                />
              ) : (
                <div className="h-20 w-20 rounded-full ownora-blue-gradient text-white text-2xl font-extrabold flex items-center justify-center ring-2 ring-[#11B5E3]/40">
                  {initial}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                className="absolute bottom-0.5 right-0.5 h-7 w-7 rounded-full bg-[#0162FD] text-white flex items-center justify-center ring-2 ring-white hover:bg-[#004ED0] transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 space-y-1">
              <h2 className="text-lg font-bold text-slate-900 truncate">
                {displayName}
              </h2>
              <p className="text-xs text-slate-500 truncate flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{user.email}</span>
              </p>
              {phone.trim() ? (
                <p className="text-xs text-slate-500 truncate flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{phone.trim()}</span>
                </p>
              ) : null}
            </div>

            {user.isEmailVerified ? (
              <div className="mt-4">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Verified Account</span>
                </span>
              </div>
            ) : null}

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Account Status</span>
                <span className="font-semibold text-emerald-600">
                  {user.isActive ? 'Active' : 'Suspended'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Display Currency</span>
                <span className="font-bold text-slate-800">{currency}</span>
              </div>
              {user.createdAt ? (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Member Since</span>
                  <span className="font-medium text-slate-700">
                    {formatDate(user.createdAt)}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 ownora-card p-6 sm:p-8 space-y-5"
        >
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">
              Account Information
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes update your profile across the Admin Console and navigation
              bar.
            </p>
          </div>

          {/* Profile Photo Picker */}
          <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {previewAvatar ? (
                <img
                  src={previewAvatar}
                  alt={displayName}
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-[#11B5E3]/40 bg-white shrink-0"
                />
              ) : (
                <div className="h-12 w-12 rounded-full ownora-blue-gradient text-white font-bold flex items-center justify-center ring-2 ring-[#11B5E3]/40 shrink-0">
                  {initial}
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Profile Photo
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Upload JPG, PNG, or WEBP (max 5 MB) or paste an image URL.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-[#0162FD] transition-colors cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
              </button>
              {previewAvatar ? (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="inline-flex items-center gap-1 rounded-xl bg-white border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <CommonFormField label="Full Name" required>
              <CommonInput
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Super Admin"
                leftIcon={<UserIcon className="h-4 w-4" />}
              />
            </CommonFormField>

            <CommonFormField
              label="Email Address"
              hint="Primary login email is managed securely"
            >
              <CommonInput
                type="email"
                value={user.email}
                disabled
                leftIcon={<Mail className="h-4 w-4" />}
              />
            </CommonFormField>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <CommonFormField label="Phone Number">
              <CommonInput
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1711-000000"
                leftIcon={<Phone className="h-4 w-4" />}
              />
            </CommonFormField>

            <CommonFormField label="Default Currency">
              <CommonSelect
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USD">USD — US Dollar ($)</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="GBP">GBP — British Pound (£)</option>
                <option value="BDT">BDT — Bangladeshi Taka (৳)</option>
              </CommonSelect>
            </CommonFormField>
          </div>

          <CommonFormField
            label="Profile Image URL (Optional)"
            hint="Or paste a direct HTTPS image link instead of uploading from device"
          >
            <CommonInput
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.png"
              rightElement={
                avatarUrl ? (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    Clear
                  </button>
                ) : null
              }
            />
          </CommonFormField>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setName(user.name || '');
                setPhone(user.phone || '');
                setCurrency(user.currency || 'USD');
                setAvatarUrl(user.avatar || '');
              }}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={profileMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {profileMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
