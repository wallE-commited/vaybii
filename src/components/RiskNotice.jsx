"use client";

import { motion } from "framer-motion";

export default function RiskNotice() {
  return (
    <section className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        className="glass border-l-4 border-l-[var(--danger)] p-6 sm:p-8"
      >
        <h3 className="text-xl font-bold text-white mb-2">Memecoins are extremely volatile.</h3>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Tokens launched on Solana can lose most or all of their value within minutes. Many are created by anonymous teams, have no utility, and may be designed to extract your funds. Vaybii is a tool for accessing these markets — not a recommendation to trade them. Never put in more than you can afford to lose entirely.
        </p>
      </motion.div>
    </section>
  );
}