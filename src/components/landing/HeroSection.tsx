'use client';

import { useRef, type MouseEvent } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  BellRing,
  Camera,
  Coins,
  FileCheck2,
  Gift,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { AppleIcon, PlayIcon } from './tx/TxKit';
import { AppShot, PhoneFrame } from './tx/Phones';

interface HeroSectionProps {
  onSectionJump: (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

const MARQUEE = [
  { icon: Receipt, label: 'Receipt Vault' },
  { icon: ShieldCheck, label: 'Warranty Tracking' },
  { icon: TrendingUp, label: 'Asset Value History' },
  { icon: BellRing, label: 'Deadline Alerts' },
  { icon: Coins, label: 'Tax & Discounts' },
  { icon: Camera, label: 'Product Photos' },
  { icon: Coins, label: 'Multi-currency' },
  { icon: FileCheck2, label: 'Claim-ready Proof' },
  { icon: Wallet, label: 'Asset Portfolio' },
  { icon: Gift, label: 'Referral Rewards' },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden="true">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: delay + i * 0.06, ease: EASE }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function HeroSection({ onSectionJump }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const sideY = useTransform(smooth, [0, 1], reduce ? [0, 0] : [70, -50]);
  const centerY = useTransform(smooth, [0, 1], reduce ? [0, 0] : [30, -20]);
  const arcScale = useTransform(smooth, [0, 0.5], reduce ? [1, 1] : [0.88, 1]);

  const row = [...MARQUEE, ...MARQUEE];

  return (
    <section id="home" className="relative overflow-hidden pt-10 sm:pt-14">
      <div
        aria-hidden="true"
        className="tx-dots pointer-events-none absolute inset-x-0 top-0 h-[760px] [mask-image:radial-gradient(55%_60%_at_50%_30%,#000,transparent)]"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 text-center">
        <motion.a
          href="#download"
          onClick={(e) => onSectionJump(e, 'download')}
          initial={reduce ? false : { opacity: 0, y: -12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pl-3 pr-1.5 text-[12px] sm:gap-2.5 sm:text-[13px] font-medium shadow-[0_6px_20px_-10px_rgba(30,64,175,.45)] ring-1 ring-slate-200/70"
        >
          <span className="flex items-center gap-1.5 text-slate-800">
            <PlayIcon className="h-4 w-4" />
            <AppleIcon className="h-4 w-4" />
            <span className="ml-0.5"><span className="hidden min-[400px]:inline">On </span>Google Play &amp; App Store</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#6aa3e6] px-3 py-1 text-white">
            Get App <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </motion.a>

        <h1 className="mx-auto mt-6 max-w-[1000px] text-[1.9rem] leading-[1.08] min-[400px]:text-[2.25rem] sm:text-[3.4rem] lg:text-[4rem]">
          <Words text="Keep every receipt, resale value" />
          <br className="hidden lg:block" />
          <Words text="& warranty in one smart vault." delay={0.18} />
        </h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: EASE }}
          className="tx-muted mx-auto mt-4 max-w-[720px] text-[15px] sm:mt-6 sm:text-[17px] leading-[1.6] sm:text-[19px]"
        >
          Save every purchase with its invoice and warranty receipt, track what
          your assets are worth over time, and get alerted before a warranty or
          return period ends.
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <motion.a
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            href="#download"
            onClick={(e) => onSectionJump(e, 'download')}
            className="tx-btn-dark h-[46px] px-6 text-[15px]"
          >
            Download the App
          </motion.a>
          <motion.a
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            href="#workflow"
            onClick={(e) => onSectionJump(e, 'workflow')}
            className="tx-btn-light h-[46px] px-6 text-[15px]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
            See How It Works
          </motion.a>
        </motion.div>
      </div>

      <div
        ref={stageRef}
        className="relative mt-8 h-[390px] w-full overflow-hidden sm:h-[560px] lg:mt-20 lg:h-[660px]"
      >
        <motion.div
          aria-hidden="true"
          style={{ scale: arcScale }}
          className="absolute left-1/2 top-0 h-[1000px] w-[1000px] max-w-none -translate-x-1/2 rounded-full sm:h-[min(1150px,96vw)] sm:w-[min(1150px,96vw)] lg:h-[min(1300px,96vw)] lg:w-[min(1300px,96vw)] bg-[linear-gradient(180deg,#d4e7fb_0%,#e6f1fd_20%,#f3f8fe_42%,rgba(255,255,255,0)_66%)]"
        />

        {/* side phones (silver, tilted) */}
        <motion.div
          style={{ y: sideY }}
          className="absolute left-1/2 top-[74px] -translate-x-[calc(50%+128px)] sm:top-[128px] sm:-translate-x-[calc(50%+215px)] lg:top-[158px] lg:-translate-x-[calc(50%+272px)]"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 230, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.7, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="origin-top -rotate-[8deg] scale-[.5] sm:scale-[.95] lg:-rotate-[10deg] lg:scale-[1.2]">
            <motion.div
              animate={reduce ? undefined : { y: [0, -16, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 2.0 }}
            >
              <PhoneFrame tone="silver" scale={1}>
              <AppShot src="/images/purchases.jpeg" alt="Ownora purchase list" priority />
            </PhoneFrame>
            </motion.div>
          </div>
          </motion.div>
        </motion.div>
        <motion.div
          style={{ y: sideY }}
          className="absolute left-1/2 top-[74px] translate-x-[calc(-50%+128px)] sm:top-[128px] sm:translate-x-[calc(-50%+215px)] lg:top-[158px] lg:translate-x-[calc(-50%+272px)]"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 230, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.7, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="origin-top rotate-[8deg] scale-[.5] sm:scale-[.95] lg:rotate-[10deg] lg:scale-[1.2]">
            <motion.div
              animate={reduce ? undefined : { y: [0, -16, 0] }}
              transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 2.8 }}
            >
              <PhoneFrame tone="silver" scale={1}>
              <AppShot src="/images/warranty.jpeg" alt="Ownora warranty tracking" priority />
            </PhoneFrame>
            </motion.div>
          </div>
          </motion.div>
        </motion.div>

        {/* center phone */}
        <motion.div
          style={{ y: centerY }}
          initial={reduce ? false : { opacity: 0, y: 160, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-[38px] -translate-x-1/2 sm:top-[82px] lg:top-[118px]"
        >
          <div className="origin-top scale-[.66] sm:scale-[1.2] lg:scale-[1.47]">
            <motion.div
              animate={reduce ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
            >
              <PhoneFrame scale={1}>
              <AppShot src="/images/home.jpeg" alt="Ownora home dashboard" priority />
            </PhoneFrame>
            </motion.div>
          </div>
        </motion.div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-white from-15% via-white/75 to-transparent" />
      </div>

      <div className="relative mx-auto mt-4 max-w-[1200px] px-5 pb-16 text-center sm:mt-10 sm:pb-24">
        <p className="tx-muted text-[18px]">Our Top Notch Features</p>
        <div className="mt-6 overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="tx-marquee flex w-max items-center gap-3">
            {row.map((m, i) => (
              <span key={i} className="tx-chip tx-chip-sq shrink-0 !text-[17px]">
                <m.icon className="h-4 w-4 text-slate-800" />
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
