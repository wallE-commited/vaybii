"use client";

import { motion } from "framer-motion";

export default function Security() {
  return (
    <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="glass-strong p-8 md:p-12 relative overflow-hidden">
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Your keyphrase. Your coins. Full stop.
          </h2>
          <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
            Vaybii is non-custodial. Your keyphrase is generated in your browser, encrypted locally, and never sent to our servers. We can't see it, can't move your funds, and can't freeze your wallet — because we don't hold it.
          </p>
        </div>

        {/* Supporting Points */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[var(--border)] mb-8">
          <div>
            <h3 className="text-base font-bold text-white mb-2">Generated on-device.</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              BIP39 keyphrase created with a cryptographically secure random source, entirely client-side.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-white mb-2">Optional passphrase.</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Add a 25th word for an extra layer on top of your seed.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-white mb-2">You hold the backup.</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Write it down. Store it offline. If you lose it, no one — including us — can recover it.
            </p>
          </div>
        </div>

        {/* Warning Callout */}
        <div className="glass border-l-4 border-l-[var(--danger)] border-y border-r border-[var(--danger)]/20 p-4 sm:p-5 rounded-xl bg-[var(--danger)]/5">
          <p className="text-sm font-medium text-white flex items-center">
            ⚠️ Vaybii will never ask for your keyphrase. Anyone who does is trying to steal from you.
          </p>
        </div>
      </div>
    </section>
  );
}