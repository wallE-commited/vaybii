"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import WalletFlowModal from "@/components/WalletFlowModal";

const FEATURES = [
  { icon: "/memecoins_icon.B2QarAeS.avif", label: "ALL SOLANA MEMECOINS" },
  { icon: "/deposit_icon.76izqal4.avif", label: "DEPOSIT FROM ALL CHAINS" },
  { icon: "/rug_detection_icon.BXcUJ9kG.avif", label: "DETECT RUGS AUTOMATICALLY" },
  { icon: "/mev_protection_icon.0nTkU8lo.avif", label: "MEV PROTECTED TRADING" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const tap = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } };

const WalletIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);

const CloseIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const DiamondSep = () => (
  <svg width="12" height="12" viewBox="0 0 24 25" fill="none" className="hidden sm:inline-block flex-shrink-0 text-[var(--text-dim)]" aria-hidden="true">
    <path fill="currentColor" fillRule="evenodd" d="m12.8 13.38 11.2-.8-11.2-.8L12 .7l-.8 11.08-11.2.8 11.2.8.8 11.07z" clipRule="evenodd" />
  </svg>
);

const shorten = (addr) => (addr ? `${addr.slice(0, 4)}...${addr.slice(-4)}` : "");

export default function Hero() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { isConnected, walletAddress, disconnect } = useWalletConnection();
  const router = useRouter();

  return (
    <>
      <section className="relative pt-24 pb-16 md:pt-28 md:pb-24 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[var(--primary)] opacity-[0.18] blur-[140px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="hero">
            <div className="heroLeft-stage">
              <div className="heroLeft-glow heroLeft-glow-trail" aria-hidden="true" />
              <div className="heroLeft-glow" aria-hidden="true" />
              <div className="heroLeft">
                <div className="img" />
              </div>
            </div>

            <motion.div initial="hidden" animate="visible" variants={containerVariants} className="heroRight">
              <motion.h1 variants={itemVariants}>
                Snipe &amp; Sell Solana Tokens
                <br />at <span className="purple">Hyperspeed</span>
              </motion.h1>

              <motion.div
                variants={itemVariants}
                className="glass-pill inline-flex w-fit max-w-full items-center px-3.5 py-1.5 rounded-full border border-[var(--border)] text-xs font-medium text-[var(--text-muted)] mt-3 mb-6"
              >
                Solana Memecoins · Self-custody · No KYC on card buys
              </motion.div>

              <motion.p variants={itemVariants} className="text-base sm:text-lg mb-8 leading-relaxed max-w-2xl font-medium">
                Buy Solana memecoins
                <br />
                Instant Snipe on Alpha pairs
                <br />
                all from your wallet.
              </motion.p>
            </motion.div>
          </div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="mt-12 md:mt-16 flex flex-col items-center gap-6 md:gap-8"
          >
            <motion.ul variants={itemVariants} className="flex flex-wrap justify-center items-center gap-x-3 gap-y-3 sm:gap-x-5 sm:gap-y-4">
              {FEATURES.map((f, i) => (
                <li key={f.label} className="flex items-center gap-2 flex-shrink-0">
                  {i > 0 && <DiamondSep />}
                  <Image src={f.icon} alt="" width={20} height={20} className="w-5 h-5 opacity-90" />
                  <span className="text-[10px] sm:text-xs font-medium tracking-wider text-[var(--text-muted)] whitespace-nowrap">
                    {f.label}
                  </span>
                </li>
              ))}
            </motion.ul>

            <motion.p variants={itemVariants} className="text-base sm:text-lg text-[var(--text-muted)] text-center">
              Connect your wallet and start sniping memes now
            </motion.p>

            <motion.div variants={itemVariants}>
              {!isConnected ? (
                <motion.button
                  {...tap}
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 min-w-[240px] text-base font-semibold text-white bg-[var(--primary)] rounded-xl
                             shadow-[0_0_24px_rgba(87,54,255,0.45),inset_0_1px_0_rgba(255,255,255,0.15)]
                             hover:shadow-[0_0_32px_rgba(87,54,255,0.65),inset_0_1px_0_rgba(255,255,255,0.2)]
                             transition-all"
                >
                  <WalletIcon />
                  Connect &amp; Snipe
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2"
                >
                  <motion.button
                    {...tap}
                    onClick={() => router.push("/portfolio")}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-w-[240px] text-base font-bold text-black bg-[var(--success)] rounded-xl
                               hover:shadow-[0_0_24px_rgba(61,220,151,0.5)] hover:brightness-110 transition-all"
                  >
                    <WalletIcon />
                    {shorten(walletAddress)} — Dashboard
                  </motion.button>
                  <motion.button
                    {...tap}
                    onClick={disconnect}
                    className="p-3.5 rounded-xl border border-[rgba(255,92,92,0.3)] bg-[rgba(255,92,92,0.1)] text-[var(--danger)]
                               hover:bg-[rgba(255,92,92,0.2)] transition-colors"
                    title="Disconnect"
                    aria-label="Disconnect"
                  >
                    <CloseIcon size={18} />
                  </motion.button>
                </motion.div>
              )}
            </motion.div>

            <motion.p variants={itemVariants} className="text-xs text-[var(--text-dim)] text-center">
              By continuing, you agree to our{" "}
              <span className="text-white hover:underline underline-offset-2 cursor-pointer">Privacy policy</span>{" "}
              and{" "}
              <span className="text-white hover:underline underline-offset-2 cursor-pointer">Terms of Use</span>
            </motion.p>
          </motion.div>
        </div>
      </section>

      <WalletFlowModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}