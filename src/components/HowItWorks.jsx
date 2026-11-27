"use client";

import { motion } from "framer-motion";

const steps = [
  {
    num: "01",
    title: "Create or import",
    subhead: "Generate a keyphrase, or bring your own.",
    body: "New to this? Vaybii generates a 12-word BIP39 keyphrase on your device. Already have a wallet? Paste your keyphrase or connect a Solana wallet.",
    subline: "Generated client-side. Never transmitted. Never stored.",
  },
  {
    num: "02",
    title: "Fund it",
    subhead: "Card or transfer. Your call.",
    body: "Buy SOL or USDC with a card through PayGate.to, or send from any wallet you already use. Funds land in your Vaybii wallet and you're live.",
    subline: null,
  },
  {
    num: "03",
    title: "Trade the feed",
    subhead: "Find, snipe, exit.",
    body: "Scan new pairs, open a position in one click, and sell from your portfolio when you're ready. Everything settles on-chain, to a wallet you control.",
    subline: null,
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold text-white">Three steps. About ninety seconds.</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="glass p-8 flex flex-col justify-between"
          >
            <div>
              <div className="text-3xl font-mono font-bold text-[var(--primary)] mb-4">{step.num}</div>
              <h3 className="text-lg font-bold text-white mb-1">{step.title}</h3>
              <p className="text-sm font-medium text-[var(--text-muted)] mb-3">{step.subhead}</p>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">{step.body}</p>
            </div>
            {step.subline && (
              <div className="pt-4 border-t border-[var(--border)] text-xs text-[var(--text-dim)] font-mono">
                {step.subline}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}