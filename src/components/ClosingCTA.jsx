"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function ClosingCTA() {
  return (
    <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[var(--primary)] opacity-10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        className="glass-strong p-10 md:p-16 text-center max-w-4xl mx-auto relative z-10"
      >
        <h2 className="text-3xl sm:text-5xl font-bold text-white mb-4">The feed's already moving.</h2>
        <p className="text-base sm:text-lg text-[var(--text-muted)] mb-8 max-w-xl mx-auto">
          Create a wallet, fund it with a card, and start scanning in under two minutes.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/wallet/create"
            className="w-full sm:w-auto px-8 py-4 text-center text-sm font-semibold text-white bg-[var(--primary)] hover:opacity-90 transition-opacity rounded-xl shadow-lg shadow-[var(--primary)]/30"
          >
            Create a wallet
          </Link>
          <Link
            href="/wallet/import"
            className="w-full sm:w-auto px-8 py-4 text-center text-sm font-semibold text-white glass hover:bg-white/10 transition-colors rounded-xl border border-[var(--border)]"
          >
            Import keyphrase
          </Link>
        </div>
      </motion.div>
    </section>
  );
}