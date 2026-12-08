'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface AmbientBackgroundProps {
  variant?: 'dark' | 'light';
}

export function AmbientBackground({ variant = 'dark' }: AmbientBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const orbOneRef = useRef<HTMLDivElement | null>(null);
  const orbTwoRef = useRef<HTMLDivElement | null>(null);
  const orbThreeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (sheetRef.current) {
        gsap.to(sheetRef.current, {
          xPercent: -24,
          yPercent: -18,
          duration: 12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbOneRef.current) {
        gsap.to(orbOneRef.current, {
          x: 160,
          y: 100,
          scale: 1.2,
          opacity: 1,
          duration: 8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbTwoRef.current) {
        gsap.to(orbTwoRef.current, {
          x: -170,
          y: 95,
          scale: 1.22,
          opacity: 1,
          duration: 10,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbThreeRef.current) {
        gsap.to(orbThreeRef.current, {
          x: 140,
          y: -110,
          scale: 1.24,
          opacity: 1,
          duration: 11,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      gsap.to('.ownora-gradient-flow', {
        backgroundPosition: '100% 50%',
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, container);

    return () => ctx.revert();
  }, []);

  if (variant === 'light') {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <div
          ref={sheetRef}
          className="absolute top-0 left-0 h-[160%] w-[160%]"
          style={{
            background:
              'linear-gradient(125deg, #F1F5FF 0%, #E6F4FF 25%, #E7FBF3 50%, #EEF1FF 75%, #F1F5FF 100%)',
            willChange: 'transform',
          }}
        />
        <div
          ref={orbOneRef}
          className="absolute -top-28 -left-24 h-[520px] w-[520px] rounded-full opacity-85"
          style={{
            background:
              'radial-gradient(circle, rgba(37,99,235,0.28) 0%, rgba(14,165,233,0.14) 46%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
        />
        <div
          ref={orbTwoRef}
          className="absolute top-[20%] -right-24 h-[500px] w-[500px] rounded-full opacity-85"
          style={{
            background:
              'radial-gradient(circle, rgba(6,182,212,0.25) 0%, rgba(16,185,129,0.15) 48%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
        />
        <div
          ref={orbThreeRef}
          className="absolute bottom-[-120px] left-[20%] h-[520px] w-[520px] rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(14,165,233,0.12) 48%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#050811]"
    >
      {/* Subtle dark gradient wash */}
      <div
        ref={sheetRef}
        className="absolute top-0 left-0 h-[160%] w-[160%]"
        style={{
          background:
            'linear-gradient(125deg, #050811 0%, #071024 30%, #061726 58%, #090F22 82%, #050811 100%)',
          willChange: 'transform',
        }}
      />

      {/* Orb 1: Electric Cobalt Blue glow */}
      <div
        ref={orbOneRef}
        className="absolute -top-36 -left-28 h-[520px] w-[520px] sm:h-[720px] sm:w-[720px] rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(circle, rgba(1,98,253,0.34) 0%, rgba(14,165,233,0.14) 45%, transparent 70%)',
          willChange: 'transform, opacity',
        }}
      />

      {/* Orb 2: Cyan -> Emerald Teal glow */}
      <div
        ref={orbTwoRef}
        className="absolute top-[16%] -right-28 h-[480px] w-[480px] sm:h-[680px] sm:w-[680px] rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(circle, rgba(6,182,212,0.28) 0%, rgba(16,185,129,0.16) 46%, transparent 70%)',
          willChange: 'transform, opacity',
        }}
      />

      {/* Orb 3: Deep Sapphire -> Emerald glow */}
      <div
        ref={orbThreeRef}
        className="absolute bottom-[-140px] left-[22%] h-[500px] w-[500px] sm:h-[720px] sm:w-[720px] rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.26) 0%, rgba(16,185,129,0.14) 48%, transparent 70%)',
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
}
