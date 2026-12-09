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
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useToast } from '../../components/Toast';
import { AmbientBackground } from '../../components/landing/AmbientBackground';
import { GsapTiltCard } from '../../components/landing/MotionPrimitives';
import { ApiError } from '../../lib/api';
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
      className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-[#050811] text-slate-50"
    >
      <AmbientBackground variant="dark" />

      {/* Centered Sign-In Glass Card */}
      <div className="gsap-login-stagger relative z-10 w-full max-w-[460px] mx-auto">
        <GsapTiltCard
            tilt={false}
            className="shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8),0_0_40px_rgba(14,165,233,0.16)]"
          >
            <div
              aria-hidden="true"
              className="h-1.5 w-full ownora-gradient-flow"
            />

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3 mb-7">
                <BrandLogo to="/" subtitle="Admin Console" dark />
                <Link
                  href="/"
                  className="ownora-btn-secondary px-3 py-2 text-xs shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-sky-400" />
                  <span>Back to Site</span>
                </Link>
              </div>

              <div className="mb-6">
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  Sign in to Admin
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                  Enter your administrator credentials to continue to the
                  dashboard.
                </p>
              </div>

              {errorMsg ? (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 p-3.5 text-xs sm:text-sm text-rose-200">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@ownora.app"
                      className="w-full h-12 rounded-xl bg-white/[0.06] border border-white/15 focus:bg-white/[0.1] focus:border-sky-400 pl-10 pr-4 text-sm font-medium text-white placeholder:text-slate-400 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full h-12 rounded-xl bg-white/[0.06] border border-white/15 focus:bg-white/[0.1] focus:border-sky-400 pl-10 pr-11 text-sm font-medium text-white placeholder:text-slate-400 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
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
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded accent-sky-400"
                    />
                    <span>Keep me signed in</span>
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    HTTPS Protected
                  </span>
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
