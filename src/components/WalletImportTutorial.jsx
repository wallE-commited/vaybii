"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose, IoChevronDown, IoChevronForward, IoChevronBack,
  IoLockClosed, IoHelpCircle, IoCheckmark,
} from "react-icons/io5";

const WALLET_GUIDES = {
  solflare: {
    name: "Solflare",
    images: [
      "/placeholder-1.jpg",
      "/placeholder-2.jpg",
      "/placeholder-3.jpg",
      "/placeholder-4.jpg",
    ],
    steps: [
      "Open Solflare and unlock your wallet.",
      "Tap Settings → Security & Privacy.",
      "Tap Show Recovery Phrase, then enter your password.",
      "Copy the 12 or 24 words in order.",
    ],
  },
  Jupiter: {
    name: "Jupiter",
    images: [
      "/jupiter-1.jpg",
      "/jupiter-2.jpg",
      "/jupiter-3.jpg",
    
    ],
    steps: [
      "Open Account Center and tap add account.",
      "Click on Import seed phrase or priate key",
      "Enter seed phrase",
      
    ],
  },
};

export default function WalletImportTutorial({ isOpen, onClose, defaultWallet = "solflare" }) {
  const [wallet, setWallet] = useState(defaultWallet);
  const [step, setStep] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const dropdownRef = useRef(null);

  const guide = WALLET_GUIDES[wallet];
  const totalSteps = guide.images.length;

  useEffect(() => { setStep(0); }, [wallet]);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      setDropdownOpen(false);
      setPaused(false);
    }
  }, [isOpen]);

  useEffect(() => { setWallet(defaultWallet); }, [defaultWallet]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [dropdownOpen]);

  // Auto-advance
  useEffect(() => {
    if (!isOpen || paused) return;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % totalSteps);
    }, 4000);
    return () => clearInterval(id);
  }, [isOpen, paused, totalSteps, wallet]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[280] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-md rounded-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)] shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/15 flex items-center justify-center">
                  <IoHelpCircle className="text-[var(--primary)] text-base" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">
                    Find your keyphrase
                  </h3>
                  <p className="text-[10px] text-[var(--text-dim)]">
                    Step-by-step for {guide.name}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                aria-label="Close"
              >
                <IoClose className="text-lg" />
              </button>
            </div>

            {/* Wallet picker */}
            <div className="p-4 pb-2 shrink-0">
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl
                             bg-white/5 border border-[var(--border)] hover:border-[var(--primary)]/40
                             transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                      Wallet
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {guide.name}
                    </span>
                  </div>
                  <motion.div
                    animate={{ rotate: dropdownOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <IoChevronDown className="text-[var(--text-dim)] text-sm" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 right-0 top-full mt-1 z-10 glass-strong rounded-xl
                                 border border-[var(--border)] overflow-hidden shadow-xl"
                    >
                      {Object.entries(WALLET_GUIDES).map(([key, g]) => (
                        <button
                          key={key}
                          onClick={() => { setWallet(key); setDropdownOpen(false); }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left
                                     hover:bg-white/5 transition-colors ${
                                       wallet === key ? "bg-[var(--primary)]/10" : ""
                                     }`}
                        >
                          <span className={`text-sm font-semibold ${
                            wallet === key ? "text-[var(--primary)]" : "text-white"
                          }`}>
                            {g.name}
                          </span>
                          {wallet === key && (
                            <IoCheckmark className="text-[var(--primary)] text-sm" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Carousel */}
            <div
              className="flex-1 p-4 pt-2 flex flex-col items-center min-h-0 overflow-y-auto"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className="w-full aspect-[9/16] max-h-[42vh] bg-white/5 rounded-xl overflow-hidden
                              flex items-center justify-center relative border border-[var(--border)]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${wallet}-${step}`}
                    src={guide.images[step]}
                    alt={`${guide.name} step ${step + 1}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => { e.target.src = "/placeholder.png"; }}
                  />
                </AnimatePresence>

                {/* Progress overlay top-right */}
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full
                                bg-black/60 backdrop-blur-sm text-[10px] font-mono text-white">
                  {step + 1}/{totalSteps}
                </div>
              </div>

              {/* Step caption */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${wallet}-${step}-caption`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="text-xs text-[var(--text-muted)] text-center mt-3 px-2 leading-relaxed"
                >
                  {guide.steps[step]}
                </motion.p>
              </AnimatePresence>

              {/* Manual nav + dots */}
              <div className="flex items-center justify-between w-full mt-3 px-2">
                <button
                  onClick={() => { setStep((s) => (s - 1 + totalSteps) % totalSteps); setPaused(true); }}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                  aria-label="Previous"
                >
                  <IoChevronBack />
                </button>

                <div className="flex gap-1.5 items-center">
                  {guide.images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setStep(idx); setPaused(true); }}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === step
                          ? "w-6 bg-[var(--primary)]"
                          : "w-1.5 bg-white/20 hover:bg-white/40"
                      }`}
                      aria-label={`Step ${idx + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => { setStep((s) => (s + 1) % totalSteps); setPaused(true); }}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                  aria-label="Next"
                >
                  <IoChevronForward />
                </button>
              </div>
            </div>

            {/* Privacy note */}
            <div className="px-4 pb-2 shrink-0">
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[var(--primary)]/5
                              border border-[var(--primary)]/20">
                <IoLockClosed className="text-[var(--primary)] text-xs shrink-0 mt-0.5" />
                <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                  Your keyphrase never leaves this device. This is only a guide —
                  Vaybii doesn't read or transmit what you copy from {guide.name}.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[var(--border)] shrink-0">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl
                           hover:brightness-110 transition-all"
              >
                Got it
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}