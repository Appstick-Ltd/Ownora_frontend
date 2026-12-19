'use client';

import type { ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from 'motion/react';
import { Star } from 'lucide-react';

/* ───────────── motion primitives ───────────── */

const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  x = 0,
  scale = 1,
  className,
  ...rest
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  className?: string;
} & Omit<HTMLMotionProps<'div'>, 'children'>) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, x, scale, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: false, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.85, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Plain wrapper kept for layout; each StaggerChild animates on its own. */
export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  gap?: number;
}) {
  return <div className={className}>{children}</div>;
}

/** Self-contained reveal (does not depend on a parent), delayed by `index`. */
export function StaggerChild({
  children,
  className,
  y = 34,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  index?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.8, delay: Math.min(index, 6) * 0.09, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ───────────── small UI atoms ───────────── */

export function SectionTag({ children }: { children: ReactNode }) {
  return (
    <span className="tx-tag">
      <Star className="h-3.5 w-3.5 fill-[#1d5bff] text-[#1d5bff]" />
      {children}
    </span>
  );
}

/** Two-tone heading: `dark` part in ink, `soft` part in grey (as in the design). */
export function TwoTone({
  dark,
  soft,
  className = '',
}: {
  dark: string;
  soft?: string;
  className?: string;
}) {
  return (
    <>
      {dark}
      {soft ? <span className={`text-[#6b6d73] ${className}`}> {soft}</span> : null}
    </>
  );
}

export function AppleIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 384 512" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

export function PlayIcon({ className = 'h-5 w-5', mono = false }: { className?: string; mono?: boolean }) {
  if (mono) {
    return (
      <svg className={className} viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">
        <path d="M48.7 18.5c-4.8 5.2-7.7 13-7.7 23v429c0 10 2.9 17.8 7.7 23L275 266z" />
        <path d="M350.8 347.8L275 272v-6l75.8-75.8 91.6 52.1c25.7 14.6 25.7 38.5 0 53.1z" />
        <path d="M275 266.2L51.1 490.1c8.4 8.9 22.3 9.9 37.9 1.1l263.6-149.8z" />
        <path d="M275 266.2l77.6-75.2L89 41.2c-15.6-8.9-29.5-7.8-37.9 1.1z" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 512 512" aria-hidden="true">
      <path fill="#4285F4" d="M48.7 18.5c-4.8 5.2-7.7 13-7.7 23v429c0 10 2.9 17.8 7.7 23l2.4 2.4L275 272v-5.8L51.1 16.1l-2.4 2.4z" />
      <path fill="#FFBA00" d="M350.8 347.8l-75.8-75.8V266l75.8-75.8 1.8 1 89.8 51.1c25.7 14.6 25.7 38.5 0 53.1l-89.8 51.1-1.8 1.4z" />
      <path fill="#00E676" d="M275 266.2L51.1 490.1c8.4 8.9 22.3 9.9 37.9 1.1l263.6-149.8-77.6-75.2z" />
      <path fill="#FF3D00" d="M275 266.2l77.6-75.2L89 41.2c-15.6-8.9-29.5-7.8-37.9 1.1L275 266.2z" />
    </svg>
  );
}

/** Dark "iOS" + light "Android" store pair, as in the design. */
export function StoreButtons({
  onStoreClick,
  size = 'md',
}: {
  onStoreClick: (platform: 'Google Play' | 'App Store') => void;
  size?: 'md' | 'lg';
}) {
  const pad = size === 'lg' ? 'h-[54px] px-7 text-[17px]' : 'h-[50px] px-6 text-[16px]';
  return (
    <div className="flex flex-wrap items-center justify-center gap-3.5">
      <motion.button
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={() => onStoreClick('App Store')}
        className={`tx-btn-dark ${pad}`}
      >
        <AppleIcon className="h-[18px] w-[18px]" />
        Download iOS
      </motion.button>
      <motion.button
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={() => onStoreClick('Google Play')}
        className={`tx-btn-light ${pad}`}
      >
        <PlayIcon className="h-[18px] w-[18px]" />
        Download Android
      </motion.button>
    </div>
  );
}

/** Endless gentle float, used to keep demo cards and phones alive between scroll reveals. */
export function Float({
  children,
  y = 10,
  duration = 5,
  delay = 0,
  className,
}: {
  children: ReactNode;
  y?: number;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      animate={reduce ? undefined : { y: [0, -y, 0] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      {children}
    </motion.div>
  );
}
