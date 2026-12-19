'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import gsap from 'gsap';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { useToast } from '../../components/Toast';
import { ApiError } from '../../lib/api';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../lib/auth-context';
import type { LoginPayload } from '../../lib/types';

export function AdminLoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const containerRef = useRef<HTMLElement | null>(null);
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

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-login-stagger', {
        y: 20,
        autoAlpha: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
    }, container);

    return () => ctx.revert();
  }, []);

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
    <main
      ref={containerRef}
      className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-6 tx-root bg-white text-[#17171c]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="tx-dots absolute inset-x-0 top-0 h-[70%] [mask-image:radial-gradient(55%_60%_at_50%_30%,#000,transparent)]" />
      </div>

      {/* Centered Sign-In Glass Card */}
      <div className="gsap-login-stagger relative z-10 w-full max-w-[480px] mx-auto">
        <div className="tx-panel overflow-hidden !rounded-[32px] border-[#e9ecf1] bg-white shadow-[0_30px_70px_-20px_rgba(15,23,42,0.18),0_8px_24px_-8px_rgba(15,23,42,0.08)]">

            <div className="p-6 sm:p-10">
              <div className="flex items-center justify-between gap-3 mb-7">
                <BrandLogo to="/" subtitle="Admin Console" />
                <Link
                  href="/"
                  className="tx-btn-light h-10 shrink-0 px-4 text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#3b7fc0]" />
                  <span>Back to Site</span>
                </Link>
              </div>

              <div className="mb-6">
                <h1 className="text-[1.9rem] leading-tight">
                  Sign in to Admin
                </h1>
                <p className="tx-muted mt-2 text-sm">
                  Enter your administrator credentials to continue to the
                  dashboard.
                </p>
              </div>

              {errorMsg ? (
                <div className="mb-5 flex items-start gap-2.5 rounded-[14px] bg-rose-50 border border-rose-200 p-3.5 text-xs sm:text-sm text-rose-700">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter admin email"
                      className="w-full h-12 rounded-[14px] bg-[#fafbfd] border border-[#e6e8ec] focus:bg-white focus:border-[#6aa3e6] focus:ring-4 focus:ring-[#6aa3e6]/20 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full h-12 rounded-[14px] bg-[#fafbfd] border border-[#e6e8ec] focus:bg-white focus:border-[#6aa3e6] focus:ring-4 focus:ring-[#6aa3e6]/20 pl-10 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 cursor-pointer"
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
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#28272d]"
                    />
                    <span>Keep me signed in</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="tx-btn-dark mt-2 h-12 w-full text-[15px] disabled:opacity-60 cursor-pointer"
                >
                  {loginMutation.isPending
                    ? 'Signing in...'
                    : 'Sign In to Dashboard'}
                </button>
              </form>
            </div>
          </div>
        <p className="tx-muted mt-5 flex items-center justify-center gap-1.5 text-center text-xs">
          <Lock className="h-3.5 w-3.5" />
          Authorized administrators only
        </p>
      </div>
    </main>
  );
}
