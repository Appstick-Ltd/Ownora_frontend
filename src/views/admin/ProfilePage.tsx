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
  CalendarDays,
  Camera,
  CheckCircle2,
  KeyRound,
  Mail,
  Save,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import {
  CommonFormField,
  CommonInput,
} from '../../components/common';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { formatDate } from '../../lib/format';

export function ProfilePage({ embedded = false }: { embedded?: boolean }) {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');
  const [removing, setRemoving] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    dob?: string;
    photo?: string;
  }>({});
  const [dob, setDob] = useState(user?.dateOfBirth || '');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setAvatarUrl(user.avatar || '');
    setDob(user.dateOfBirth || '');
  }, [user]);

  const profileMutation = useMutation({
    mutationFn: (payload: {
      name?: string;
      avatar?: string | null;
      dateOfBirth?: string | null;
    }) => updateProfile(payload),
    onSuccess: (msg) => {
      toast.success(msg);
    },
    onError: (err) => {
      const fields = err instanceof ApiError ? err.fieldErrors : {};
      const mapped = {
        name: fields.name,
        dob: fields.dateOfBirth ?? fields.dob,
        photo: fields.image ?? fields.avatar,
      };
      setErrors(mapped);
      if (!Object.values(mapped).some(Boolean)) {
        toast.error(
          err instanceof ApiError ? err.message : 'Failed to update profile.',
        );
      }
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

    setErrors((p) => ({ ...p, photo: undefined }));
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setErrors((p) => ({
        ...p,
        photo: 'Please choose a valid PNG, JPG, or WEBP image.',
      }));
      return;
    }
    if (file.size > 1024 * 1024) {
      setErrors((p) => ({ ...p, photo: 'Image must be 1 MB or smaller.' }));
      return;
    }

    try {
      const url = await adminApi.uploadImage(file);
      setAvatarUrl(url);
      toast.info('Photo uploaded — click Save Changes to update your profile.');
    } catch (err) {
      setErrors((p) => ({
        ...p,
        photo: err instanceof Error ? err.message : 'Could not process image.',
      }));
    }
  };

  const handleRemoveImage = async () => {
    const url = avatarUrl.trim();
    if (!url) return;
    setRemoving(true);
    try {
      await adminApi.deleteUploadedFile(url);
      // Null the avatar in the database immediately.
      await updateProfile({ avatar: null });
      setAvatarUrl('');
      toast.success('Photo removed.');
    } catch (err) {
      setErrors((p) => ({
        ...p,
        photo: err instanceof ApiError ? err.message : 'Failed to remove photo.',
      }));
    } finally {
      setRemoving(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    // Sent to the API as-is; its validation errors show under the fields.
    setErrors({});
    profileMutation.mutate({
      name: trimmedName,
      ...(dob ? { dateOfBirth: dob } : {}),
      ...(avatarUrl.trim()
        ? { avatar: avatarUrl.trim() }
        : user.avatar
          ? { avatar: null }
          : {}),
    });
  };

  return (
    <div className="w-full space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleImagePick}
        className="hidden"
      />

      {!embedded ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
              Profile Settings
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Update your full name and profile photo. Your email is verified and
              cannot be changed.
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
      ) : null}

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
            </div>

            <div className="mt-4">
              {user.isEmailVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Email Verified</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                  <Mail className="h-3 w-3" />
                  <span>Email Not Verified</span>
                </span>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Account Status</span>
                <span className="font-semibold text-emerald-600">
                  {user.isActive ? 'Active' : 'Suspended'}
                </span>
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
          noValidate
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
          <div
            className={`rounded-2xl bg-slate-50/80 border p-4 flex flex-wrap items-center justify-between gap-4 ${
              errors.photo ? 'border-red-500' : 'border-slate-200/80'
            }`}
          >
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
                  Upload JPG, PNG, or WEBP (max 1 MB).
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
                  disabled={removing}
                  onClick={() => void handleRemoveImage()}
                  className="inline-flex items-center gap-1 rounded-xl bg-white border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{removing ? 'Removing...' : 'Remove'}</span>
                </button>
              ) : null}
            </div>
          </div>
          {errors.photo ? (
            <p className="-mt-3 text-[11px] font-medium text-red-600">
              {errors.photo}
            </p>
          ) : null}

          <div className="space-y-4">
            <CommonFormField label="Full Name" required error={errors.name}>
              <CommonInput
                type="text"
                invalid={Boolean(errors.name)}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder="Super Admin"
                leftIcon={<UserIcon className="h-4 w-4" />}
              />
            </CommonFormField>

            <CommonFormField label="Date of Birth" hint="Optional" error={errors.dob}>
              <CommonInput
                type="date"
                invalid={Boolean(errors.dob)}
                value={dob}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => {
                  setDob(e.target.value);
                  setErrors((p) => ({ ...p, dob: undefined }));
                }}
                leftIcon={<CalendarDays className="h-4 w-4" />}
              />
            </CommonFormField>

            <CommonFormField label="Email Address" hint="Email cannot be changed">
              <CommonInput
                type="email"
                value={user.email}
                disabled
                leftIcon={<Mail className="h-4 w-4" />}
                rightElement={
                  user.isEmailVerified ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-amber-600">
                      Not verified
                    </span>
                  )
                }
              />
            </CommonFormField>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setName(user.name || '');
                setAvatarUrl(user.avatar || '');
                setDob(user.dateOfBirth || '');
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
