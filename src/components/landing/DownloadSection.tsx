'use client';

import { motion } from 'motion/react';
import { Float, Reveal, StoreButtons } from './tx/TxKit';
import { AppShot, PhoneFrame } from './tx/Phones';

export function DownloadSection({
  onStoreClick,
}: {
  onStoreClick: (platform: 'Google Play' | 'App Store') => void;
}) {
  return (
    <section id="download" className="scroll-mt-24 px-4 py-10 sm:py-16">
      <div className="tx-panel mx-auto grid max-w-[1200px] items-center gap-8 overflow-hidden px-6 pt-12 sm:px-14 md:grid-cols-[1.1fr_1fr] md:pt-0">
        <Reveal className="py-2 text-center md:py-20 md:text-left">
          <h2 className="text-[1.75rem] sm:text-5xl lg:text-[3.2rem]">
            Take Your Vault Anywhere!
          </h2>
          <p className="tx-muted mx-auto mt-5 max-w-[480px] text-[17px] leading-[1.6] md:mx-0">
            Save receipts, track asset values and get warranty and return alerts
            right from your pocket, on Google Play and the App Store.
          </p>
          <div className="mt-8 flex justify-center md:justify-start [&>div]:justify-center md:[&>div]:justify-start">
            <StoreButtons onStoreClick={onStoreClick} />
          </div>
        </Reveal>

        <div className="relative flex h-[190px] justify-center overflow-hidden md:h-[460px] md:self-end">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-14 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(191,219,254,.9),rgba(219,234,254,.5)_60%,transparent)]"
          />
          <motion.div
            initial={{ opacity: 0, y: 120 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: '-60px' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mt-12 md:mt-16"
          >
            <Float y={10} duration={5.5} className="max-md:origin-top max-md:scale-[.78]"><PhoneFrame>
              <AppShot src="/images/home.jpeg" alt="Ownora home dashboard" />
            </PhoneFrame></Float>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
