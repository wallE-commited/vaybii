"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose, IoCard, IoGlobeOutline,
} from "react-icons/io5";

const PRESETS = [100, 200, 500, 1000];
const MIN_AMOUNT = 100;
const DEFAULT_AMOUNT = "100";
const PROCESSING_MS = 1500;

export default function DepositModal({ isOpen, onClose }) {
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | unavailable

  const numericAmount = parseFloat(amount) || 0;
  const valid = numericAmount >= MIN_AMOUNT;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!valid || status === "processing") return;

    setStatus("processing");
    setTimeout(() => setStatus("unavailable"), PROCESSING_MS);
  };

  const handleClose = () => {
    setStatus("idle");
    setAmount(DEFAULT_AMOUNT);
    setEmail("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[250] flex items-center justify-center
                     bg-black/70 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="glass-strong w-full max-w-md rounded-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <IoCard className="text-[var(--primary)]" />
                <h2 className="text-base font-bold text-white">Deposit</h2>
              </div>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                aria-label="Close"
              >
                <IoClose className="text-lg" />
              </button>
            </div>

            {status === "processing" ? (
              <div className="p-10 text-center space-y-3">
                <div className="w-10 h-10 mx-auto rounded-full border-2 border-[var(--primary)]/30
                                border-t-[var(--primary)] animate-spin" />
                <p className="text-sm text-white">Processing…</p>
                <p className="text-xs text-[var(--text-dim)]">Checking availability</p>
              </div>
            ) : status === "unavailable" ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-[var(--danger)]/10
                                border border-[var(--danger)]/20
                                flex items-center justify-center">
                  <IoGlobeOutline className="text-3xl text-[var(--danger)]" />
                </div>
                <p className="text-base text-white font-semibold">
                  Method not available in your region
                </p>
                <p className="text-xs text-[var(--text-dim)] leading-relaxed max-w-xs mx-auto">
                  Card deposits aren't supported in your area yet. We're working
                  on adding more regions — check back soon.
                </p>
                <button
                  onClick={handleClose}
                  className="mt-2 px-5 py-2 text-sm text-white glass rounded-xl
                             hover:border-[var(--primary)]/40 transition-colors"
                >
                  Got it
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAmount(String(p))}
                      className={`py-2 rounded-xl text-sm font-semibold transition-colors ${
                        amount === String(p)
                          ? "bg-[var(--primary)] text-white"
                          : "glass text-white hover:border-[var(--primary)]/40"
                      }`}
                    >
                      ${p}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-xs text-[var(--text-dim)] mb-1 block">
                    Amount (USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]">
                      $
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
                      className="w-full h-12 pl-7 pr-3 text-lg font-mono bg-transparent
                                 border border-[var(--border)] rounded-xl text-white
                                 outline-none focus:border-[var(--primary)]/60 transition-colors"
                      placeholder="0.00"
                    />
                  </div>
                  {numericAmount > 0 && numericAmount < MIN_AMOUNT && (
                    <p className="text-[10px] text-[var(--danger)] mt-1">
                      Minimum deposit is ${MIN_AMOUNT}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs text-[var(--text-dim)] mb-1 block">
                    Email (optional — for receipt)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-transparent border border-[var(--border)]
                               rounded-xl text-white outline-none focus:border-[var(--primary)]/60 transition-colors"
                    placeholder="Enter email address"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!valid || status === "processing"}
                  className="w-full py-3 bg-[var(--primary)] hover:brightness-110 disabled:opacity-40
                             disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all
                             shadow-[0_0_20px_rgba(87,54,255,0.35)]"
                >
                  Continue — ${numericAmount.toFixed(2)}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}