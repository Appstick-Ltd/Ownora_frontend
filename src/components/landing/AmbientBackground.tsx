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
  const spotRef = useRef<HTMLDivElement | null>(null);

  // Soft spotlight that follows the pointer (desktop only).
  useEffect(() => {
    const spot = spotRef.current;
    if (!spot || variant !== 'dark') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        spot.style.setProperty('--mx', `${e.clientX}px`);
        spot.style.setProperty('--my', `${e.clientY}px`);
        spot.style.opacity = '1';
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [variant]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (sheetRef.current) {
        gsap.to(sheetRef.current, {
          xPercent: -8,
          yPercent: -6,
          duration: 28,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbOneRef.current) {
        gsap.to(orbOneRef.current, {
          x: 60,
          y: 40,
          scale: 1.06,
          opacity: 0.7,
          duration: 20,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbTwoRef.current) {
        gsap.to(orbTwoRef.current, {
          x: -60,
          y: 40,
          scale: 1.06,
          opacity: 0.7,
          duration: 24,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbThreeRef.current) {
        gsap.to(orbThreeRef.current, {
          x: 50,
          y: -40,
          scale: 1.06,
          opacity: 0.7,
          duration: 26,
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
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#F7FAFF]"
      >
        <div
          ref={sheetRef}
          className="absolute top-0 left-0 h-[160%] w-[160%]"
          style={{
            background:
              'linear-gradient(180deg, #F4F8FF 0%, #F9FBFF 45%, #F6F8FF 100%)',
            willChange: 'transform',
          }}
        />
        {/* Sky glow behind the hero, like a soft halo */}
        <div
          className="absolute -top-[18%] left-1/2 h-[640px] w-[1200px] max-w-[160vw] -translate-x-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(147,197,253,0.55) 0%, rgba(191,219,254,0.28) 42%, transparent 70%)',
            filter: 'blur(10px)',
          }}
        />
        <div
          ref={orbOneRef}
          className="absolute top-[4%] -left-32 h-[520px] w-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(253,230,170,0.28) 0%, rgba(254,243,205,0.1) 48%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
        />
        <div
          ref={orbTwoRef}
          className="absolute top-[12%] -right-32 h-[540px] w-[540px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(196,181,253,0.3) 0%, rgba(221,214,254,0.12) 48%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
        />
        <div
          ref={orbThreeRef}
          className="absolute bottom-[-140px] left-[24%] h-[560px] w-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(125,211,252,0.18) 0%, rgba(186,230,253,0.08) 48%, transparent 72%)',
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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#060914]"
    >
      {/* Deep ink base with a gentle vertical falloff */}
      <div
        ref={sheetRef}
        className="absolute top-0 left-0 h-[160%] w-[160%]"
        style={{
          background:
            'linear-gradient(180deg, #060914 0%, #081022 45%, #060914 100%)',
          willChange: 'transform',
        }}
      />

      {/* Top-centre aurora */}
      <div
        className="absolute -top-[22%] left-1/2 h-[620px] w-[1100px] max-w-[140vw] -translate-x-1/2 rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(37,99,235,0.28) 0%, rgba(14,165,233,0.10) 42%, transparent 70%)',
          filter: 'blur(8px)',
        }}
      />

      {/* Drifting colour orbs */}
      <div
        ref={orbOneRef}
        className="absolute -top-24 -left-32 h-[520px] w-[520px] sm:h-[680px] sm:w-[680px] rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(1,98,253,0.20) 0%, rgba(14,165,233,0.06) 48%, transparent 70%)',
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={orbTwoRef}
        className="absolute top-[18%] -right-32 h-[480px] w-[480px] sm:h-[640px] sm:w-[640px] rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.14) 0%, rgba(6,182,212,0.07) 48%, transparent 70%)',
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={orbThreeRef}
        className="absolute bottom-[-160px] left-[18%] h-[500px] w-[500px] sm:h-[700px] sm:w-[700px] rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(99,102,241,0.16) 0%, rgba(37,99,235,0.06) 48%, transparent 70%)',
          willChange: 'transform, opacity',
        }}
      />

      {/* Fine grid, fading out towards the edges */}
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage:
            'radial-gradient(ellipse 80% 60% at 50% 25%, #000 25%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 60% at 50% 25%, #000 25%, transparent 78%)',
        }}
      />

      {/* Cursor spotlight */}
      <div
        ref={spotRef}
        className="absolute inset-0 opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(420px circle at var(--mx, 50%) var(--my, 30%), rgba(56,189,248,0.10), transparent 60%)',
        }}
      />

      {/* Edge vignette keeps text contrast high */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 55%, rgba(3,5,12,0.55) 100%)',
        }}
      />
    </div>
  );
}
