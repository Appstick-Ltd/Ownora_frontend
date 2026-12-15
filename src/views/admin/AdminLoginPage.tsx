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
import { AmbientBackground } from '../../components/landing/AmbientBackground';
import { GsapTiltCard } from '../../components/landing/MotionPrimitives';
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
      className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-6 landing-theme landing-light bg-[#F7FAFF] text-slate-900"
    >
      <AmbientBackground variant="light" />

      {/* Centered Sign-In Glass Card */}
      <div className="gsap-login-stagger relative z-10 w-full max-w-[460px] mx-auto">
        <GsapTiltCard
            tilt={false}
            className="shadow-[0_30px_70px_-30px_rgba(30,64,175,0.35)]"
          >
            <div
              aria-hidden="true"
              className="h-1.5 w-full ownora-gradient-flow"
            />

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3 mb-7">
                <BrandLogo to="/" subtitle="Admin Console" />
                <Link
                  href="/"
                  className="ownora-btn-secondary px-3 py-2 text-xs shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-sky-600" />
                  <span>Back to Site</span>
                </Link>
              </div>

              <div className="mb-6">
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Sign in to Admin
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                  Enter your administrator credentials to continue to the
                  dashboard.
                </p>
              </div>

              {errorMsg ? (
                <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-rose-50 border border-rose-200 p-3.5 text-xs sm:text-sm text-rose-700">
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
                      className="w-full h-12 rounded-lg bg-white border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all"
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
                      className="w-full h-12 rounded-lg bg-white border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 pl-10 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all"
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
                      className="h-4 w-4 rounded accent-sky-600"
                    />
                    <span>Keep me signed in</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="ownora-btn-primary mt-2 w-full h-12 text-sm disabled:opacity-60 cursor-pointer"
                >
                  {loginMutation.isPending
                    ? 'Signing in...'
                    : 'Sign In to Dashboard'}
                </button>
              </form>
            </div>
          </GsapTiltCard>
      </div>
    </main>
  );
}
