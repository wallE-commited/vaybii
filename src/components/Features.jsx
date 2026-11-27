"use client";

import { motion } from "framer-motion";

// ---- Icons (inline SVG — no dependency) ----
const RadarIcon = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19.07 4.93A10 10 0 0 0 6.99 3.34" />
    <path d="M2.29 9.62A10 10 0 1 0 21.31 8.35" />
    <path d="M16.24 7.76A6 6 0 1 0 8.23 16.67" />
    <path d="M12 18h.01" />
    <circle cx="12" cy="12" r="2" />
    <path d="m13.41 10.59 5.66-5.66" />
  </svg>
);

const CardIcon = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </svg>
);

const BoltIcon = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>
);

const features = [
  {
    icon: RadarIcon,
    title: "See pairs first",
    body: "Fresh Solana pairs hit your feed the moment liquidity lands. Filter by age, holders, and volume.",
  },
  {
    icon: CardIcon,
    title: "Fund without KYC",
    body: "Visa, Mastercard, Apple Pay, Google Pay. USDC or SOL in seconds — no wires, no account review.",
  },
  {
    icon: BoltIcon,
    title: "Snipes that land",
    body: "Priority fee presets, configurable slippage, one-tap execution from the feed. Live PnL per position.",
  },
];

export default function Features() {
  const container = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <section className="py-20 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Catch the runner before the chart prints.
        </h2>
        <p className="text-base sm:text-lg text-[var(--text-muted)]">
          Live pair discovery. Card funding in seconds. One-tap snipes. No KYC, no wires, no waiting.
        </p>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        {features.map((feat, index) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={index}
              variants={item}
              whileHover={{ y: -4 }}
              className="glass group p-6 flex flex-col gap-4 transition-all duration-200 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-[var(--primary)]/10"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg
                              bg-gradient-to-br from-[var(--primary)]/20 to-[var(--primary)]/5
                              border border-[var(--primary)]/25 text-[var(--primary)]
                              group-hover:border-[var(--primary)]/50
                              group-hover:shadow-[0_0_20px_rgba(87,54,255,0.35)]
                              transition-all duration-200">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">{feat.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {feat.body}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}