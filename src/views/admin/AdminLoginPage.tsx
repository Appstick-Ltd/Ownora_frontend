'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useToast } from '../../components/Toast';
import { EASE_OUT_QUINT } from '../../components/landing/MotionPrimitives';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import type { LoginPayload } from '../../lib/types';

export function AdminLoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/admin/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: () => {
      toast.success('Welcome back to Ownora Admin!');
      router.replace('/admin/dashboard');
    },
    onError: (err) => {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Please verify your credentials.',
      );
    },
  });

  if (!isLoading && isAuthenticated) {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Please enter your admin email and password.');
      return;
    }
    setErrorMsg(null);
    loginMutation.mutate({ email: trimmedEmail, password, rememberMe });
  };

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-[#E4EEFF] via-[#F4F8FF] to-[#DFF4FD] text-[#0F172A]">
      {/* Subtle ambient Ownora color backdrop so glass transparency visibly shines */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#0162FD]/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-[#11B5E3]/22 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-[#22D6BB]/14 blur-3xl" />
      </div>

      {/* Centered Transparent Modal Form */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
        className="relative z-10 w-full max-w-[440px]"
      >
        <div className="rounded-[28px] bg-white/55 backdrop-blur-2xl ring-1 ring-white/80 p-6 sm:p-8">
          {/* Top row inside modal: Brand + Back to Landing right before heading */}
          <div className="flex items-center justify-between gap-3 mb-7">
            <BrandLogo to="/" subtitle="Admin Console" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/70 hover:bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] ring-1 ring-white/90 transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#0162FD]" />
              <span>Back to Landing</span>
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Sign in to Admin
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
              Enter your administrator credentials to access the console.
            </p>
          </div>

          {errorMsg ? (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#FEF2F2]/90 backdrop-blur-sm p-3.5 text-xs sm:text-sm text-[#DC2626]">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ownora.app"
                  className="w-full h-12 rounded-xl bg-white/75 focus:bg-white pl-10 pr-4 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0162FD] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full h-12 rounded-xl bg-white/75 focus:bg-white pl-10 pr-11 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0162FD] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0162FD]"
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            <motion.button
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loginMutation.isPending}
              className="mt-2 w-full h-12 rounded-xl bg-[#0162FD] text-sm font-semibold text-white hover:bg-[#004ED0] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loginMutation.isPending
                ? 'Signing in...'
                : 'Sign In to Dashboard'}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
