'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { Reveal, StoreButtons, TwoTone } from './tx/TxKit';
import { AppShot, PhoneFrame } from './tx/Phones';

const AUDIENCE = [
  'Online Shoppers',
  'Gadget Lovers',
  'Families',
  'Freelancers',
  'Collectors',
];

const EASE = [0.22, 1, 0.36, 1] as const;

const SCREENS = [
  { key: 'home', node: <AppShot src="/images/home.jpeg" alt="Ownora home dashboard" /> },
  { key: 'purchases', node: <AppShot src="/images/purchases.jpeg" alt="Ownora purchase list" /> },
  { key: 'warranty', node: <AppShot src="/images/warranty.jpeg" alt="Ownora warranty tracking" /> },
  { key: 'assets', node: <AppShot src="/images/asset.jpeg" alt="Ownora asset list" /> },
  { key: 'referral', node: <AppShot src="/images/referall.jpeg" alt="Ownora referral rewards" /> },
];

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function useViewportWidth() {
  const [w, setW] = useState(1440);
  // layout effect: measure before first paint so phones never fly in from desktop positions
  useIsoLayoutEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener('resize', on, { passive: true });
    return () => window.removeEventListener('resize', on);
  }, []);
  return w;
}

function PhoneCarousel() {
  const reduce = useReducedMotion();
  const vw = useViewportWidth();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  // Raw pointer offset -> critically-damped spring. Smooths uneven mouse event timing
  // (the cause of the centre phone "trembling") and gives an overshoot-free return.
  const dragRaw = useMotionValue(0);
  const dragX = useSpring(dragRaw, { stiffness: 420, damping: 42, mass: 0.6 });
  // Paint every phone once at the largest scale first, so the GPU layer is rasterised at
  // full resolution. Afterwards phones only scale *down* from it, which stays crisp AND smooth.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, []);
  const n = SCREENS.length;
  const prevOffsets = useRef<number[]>([]);

  useEffect(() => {
    if (reduce || paused || grabbing) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % n), 3600);
    return () => window.clearInterval(id);
  }, [reduce, paused, grabbing, n]);

  const offsets = SCREENS.map((_, i) => ((((i - active + 2) % n) + n) % n) - 2);
  useEffect(() => {
    prevOffsets.current = offsets;
  });

  // Drag / swipe with mouse or touch to change the active screen.
  // The phones follow the pointer live; on release we snap to the nearest screen.
  const drag = useRef({ id: -1, startX: 0, moved: false, dragging: false });
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { id: e.pointerId, startX: e.clientX, moved: false, dragging: true };
    if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId);
    setGrabbing(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.dragging || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) d.moved = true;
    // soft resistance so the drag feels weighted, not 1:1 twitchy
    if (d.moved) dragRaw.set(Math.round(Math.max(-gap, Math.min(gap, dx * 0.9))));
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (d.id !== e.pointerId || !d.dragging) return;
    d.dragging = false;
    const dx = e.clientX - d.startX;
    const threshold = mobile ? 40 : 80;
    if (d.moved && Math.abs(dx) >= threshold) {
      setActive((a) => (dx < 0 ? (a + 1) % n : (a - 1 + n) % n));
    }
    dragRaw.set(0);
    setGrabbing(false);
    // keep `moved` until after the trailing click so it doesn't select a phone
    window.setTimeout(() => {
      drag.current.moved = false;
    }, 0);
  };

  const mobile = vw < 640;
  const tablet = vw >= 640 && vw < 1024;
  const small = vw < 380;
  const centerScale = small ? 0.52 : mobile ? 0.6 : tablet ? 1.05 : 1.17;
  const sideScale = small ? 0.42 : mobile ? 0.5 : tablet ? 0.86 : 0.9;
  const gap = small ? 150 : mobile ? 182 : tablet ? 318 : 346;
  const farGap = small ? 270 : mobile ? 330 : tablet ? 590 : 655;
  const stageH = small ? 330 : mobile ? 372 : tablet ? 660 : 740;

  return (
    <div
      className="relative -mb-8 mt-8 overflow-hidden sm:mt-16 pb-20 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative mx-auto select-none"
        style={{ height: stageH, touchAction: 'pan-y', cursor: grabbing ? 'grabbing' : 'grab' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
      >
        <motion.div className="absolute inset-0" style={{ x: dragX, willChange: 'transform' }}>
        {SCREENS.map((sc, i) => {
          const o = offsets[i];
          // The phone that wraps from one far edge to the other must not fly across the stage.
          const wrapped = prevOffsets.current[i] !== undefined && Math.abs(o - prevOffsets.current[i]) > 2;
          const abs = Math.abs(o);
          const x = o === 0 ? 0 : Math.sign(o) * (abs === 1 ? gap : farGap);
          const scale = o === 0 ? centerScale : sideScale - (abs === 2 ? 0.08 : 0);
          const opacity = abs === 0 ? 1 : abs === 1 ? (mobile ? 0.55 : 1) : mobile || tablet ? 0 : 0.45;
          return (
            <motion.div
              key={sc.key}
              initial={false}
              animate={{ x, scale: ready ? scale : centerScale, opacity: ready ? opacity : 0, y: 0 }}
              transition={wrapped || !ready ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => {
                if (!drag.current.moved) setActive(i);
              }}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                marginLeft: -145,
                marginTop: -298,
                zIndex: 10 - abs,
                cursor: 'inherit',
                willChange: 'transform',
                backfaceVisibility: 'hidden',
                pointerEvents: opacity === 0 ? 'none' : 'auto',
              }}
            >
              <PhoneFrame tone={o === 0 ? 'black' : 'glass'}>{sc.node}</PhoneFrame>
            </motion.div>
          );
        })}
        </motion.div>
      </div>
      <div className="relative z-20 mt-2 flex items-center justify-center gap-2" role="tablist" aria-label="App screens">
        {SCREENS.map((sc, i) => (
          <button
            key={sc.key}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Show screen ${i + 1}`}
            onClick={() => setActive(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'w-7 bg-[#28272d]' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
          />
        ))}
      </div>
    </div>
  );
}

export function ShowcaseSection({
  onStoreClick,
}: {
  onStoreClick: (p: 'Google Play' | 'App Store') => void;
}) {
  const reduce = useReducedMotion();
  return (
    <section id="about" className="relative scroll-mt-24 py-8 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1250px] overflow-hidden [mask-image:linear-gradient(180deg,transparent_0,#000_18%,#000_82%,transparent_100%)]">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(228,239,251,.7)_22%,rgba(238,245,252,.85)_55%,rgba(255,255,255,0)_100%)]" />
        <div className="absolute left-1/2 top-[3%] h-64 w-[60rem] -translate-x-1/2 rounded-full bg-[#cfe2f7]/80 blur-3xl" />
        <motion.div animate={reduce ? undefined : { x: [0, 60, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} className="absolute left-[2%] top-[24%] h-44 w-[34rem] rounded-full bg-white/90 blur-3xl" />
        <motion.div animate={reduce ? undefined : { x: [0, -70, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} className="absolute right-[0%] top-[34%] h-52 w-[38rem] rounded-full bg-white/90 blur-3xl" />
        <div className="absolute left-[25%] top-[64%] h-52 w-[46rem] rounded-full bg-white/95 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-5 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-[1020px] text-[1.7rem] leading-[1.22] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.22]">
            <TwoTone
              dark="Design a smarter way to own with a vault that keeps your"
              soft="receipts, value, and alerts simple to follow."
            />
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-8 sm:mt-16">
          <p className="tx-muted text-[18px]">Built for every buyer</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {AUDIENCE.map((a, i) => (
              <motion.span
                key={a}
                whileHover={{ y: -3 }}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.07, ease: EASE }}
                className="tx-chip !text-[17px]"
              >
                # {a}
              </motion.span>
            ))}
          </div>
        </Reveal>
      </div>

      <PhoneCarousel />

      <div className="relative mx-auto mt-6 max-w-[1200px] px-5 text-center">
        <Reveal>
          <h3 className="text-[1.5rem] sm:text-[2.5rem]">Track with Purpose, Not Just Price</h3>
          <p className="tx-muted mx-auto mt-4 max-w-[760px] text-[16px] sm:mt-5 sm:text-[20px] leading-[1.6]">
            Stay on top of every purchase with a system that fits your habits.
            Receipts, asset values and gentle deadline reminders help you keep
            proof and never miss a deadline.
          </p>
          <div className="mt-8">
            <StoreButtons onStoreClick={onStoreClick} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
