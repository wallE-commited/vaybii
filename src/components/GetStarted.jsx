"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import WalletFlowModal from "@/components/WalletFlowModal";

const STEPS = [
  { icon: "https://autosnipe.ai/_app/immutable/assets/step1.udBCdLvM.svg", label: "Connect a Solana Wallet" },
  { icon: "https://autosnipe.ai/_app/immutable/assets/step2.DfBDx9Ov.svg", label: "Enable Auto-Sweep" },
  { icon: "https://autosnipe.ai/_app/immutable/assets/step3.BfhO-vzB.svg", label: "Start Sniping Tokens" },
];

const tap = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } };

const WalletIcon = ({ className = "" }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);

const CloseIcon = ({ className = "" }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const shorten = (addr) => (addr ? `${addr.slice(0, 4)}...${addr.slice(-4)}` : "");

function GetStarted() {
  const { isConnected, walletAddress, disconnect } = useWalletConnection();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <section className="w-full flex flex-col py-16 px-4 items-center justify-center gap-12 border-t border-[var(--border)]">
        <h2 className="text-[31px] font-extrabold leading-[38px] tracking-tight text-center">
          <span className="text-[var(--primary)] drop-shadow-[0_0_10px_rgba(87,54,255,0.55)]">
            Get Started
          </span>{" "}
          in Just 3 Steps
        </h2>

        <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4">
          {STEPS.map((step, i) => (
            <React.Fragment key={step.label}>
              <div className="flex flex-col items-center gap-3 w-full md:w-1/3">
                <img
                  src={step.icon}
                  alt={`Step ${i + 1}`}
                  width={56}
                  height={56}
                  className="h-10 w-10 md:h-14 md:w-14 opacity-90"
                />
                <p className="text-sm md:text-base text-[var(--text-muted)] text-center max-w-[160px] font-medium leading-snug">
                  {step.label}
                </p>
              </div>

              {i < STEPS.length - 1 && (
                <div className="hidden md:flex items-center w-full md:w-auto flex-1 max-w-[100px] mx-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-[var(--text-dim)]" />
                  <div className="flex-1 border-t border-dashed border-[var(--border)]" />
                  <div className="h-1.5 w-1.5 rounded-full bg-[var(--text-dim)]" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="flex flex-col items-center justify-center gap-3 mt-2">
          {!isConnected ? (
            <motion.button
              {...tap}
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-[var(--primary)] hover:brightness-110 text-white text-sm font-semibold px-6 py-2.5 rounded-xl
                         transition-all shadow-[0_0_20px_rgba(87,54,255,0.45)] hover:shadow-[0_0_28px_rgba(87,54,255,0.65)]"
            >
              <WalletIcon />
              Connect &amp; Snipe
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2"
            >
              <motion.button
                {...tap}
                onClick={() => router.push("/portfolio")}
                className="flex items-center gap-2 bg-[var(--success)] hover:brightness-110 text-black font-bold text-sm px-5 py-2.5 rounded-xl
                           transition-all hover:shadow-[0_0_20px_rgba(61,220,151,0.5)]"
              >
                <WalletIcon />
                {shorten(walletAddress)} — Dashboard
              </motion.button>
              <motion.button
                {...tap}
                onClick={disconnect}
                className="p-2.5 bg-[rgba(255,92,92,0.10)] hover:bg-[rgba(255,92,92,0.20)] border border-[rgba(255,92,92,0.30)] rounded-xl
                           text-[var(--danger)] transition-colors"
                title="Disconnect Wallet"
              >
                <CloseIcon />
              </motion.button>
            </motion.div>
          )}
        </div>
      </section>

      <WalletFlowModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}

export default GetStarted;