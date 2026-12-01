"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose, IoArrowDownCircle, IoTrendingUp, IoTrendingDown,
  IoWater, IoPulse, IoWallet, IoTime,
} from "react-icons/io5";
import { fmtUsd, fmtPrice } from "@/lib/format";

export default function PaperTokenModal({ position, isOpen, onClose, onClosePosition }) {
  if (!position) return null;

  const positive = position.pnlUsd >= 0;
  const hasOverride = position.mcap != null || position.liquidity != null;

  const handleClose = () => {
    onClosePosition?.(position.id);
    onClose?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[250] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="glass-strong w-full max-w-md rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-3 min-w-0">
                {position.icon ? (
                  <img
                    src={position.icon}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover bg-white/5 shrink-0"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/25
                                  flex items-center justify-center text-sm font-bold text-[var(--primary)] shrink-0">
                    {(position.symbol ?? "?").slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-base font-bold text-white truncate">
                    {position.symbol ?? "Unknown"}
                  </p>
                  <p className="text-xs text-[var(--text-dim)] truncate">
                    {position.name ?? "Paper position"}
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

            <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Live price */}
              <div className="glass rounded-xl p-4">
                <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide mb-1">
                  Current Price
                </p>
                <p className="text-2xl font-bold font-mono text-white">
                  ${fmtPrice(position.currentPrice)}
                </p>
                <p
                  className={`text-sm font-semibold mt-1 flex items-center gap-1 ${
                    positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                  }`}
                >
                  {positive ? <IoTrendingUp /> : <IoTrendingDown />}
                  {positive ? "+" : ""}{position.pnlPct.toFixed(2)}%
                </p>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                    Entry Price
                  </p>
                  <p className="text-sm font-mono text-white">
                    ${fmtPrice(position.entry_price_usd)}
                  </p>
                </div>
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                    Amount Held
                  </p>
                  <p className="text-sm font-mono text-white">
                    {Number(position.token_amount ?? 0).toLocaleString(undefined, {
                      maximumFractionDigits: 4,
                    })}
                  </p>
                </div>
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                    Spent
                  </p>
                  <p className="text-sm font-mono text-white">
                    {fmtUsd(position.usd_spent)}
                  </p>
                </div>
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                    Current Value
                  </p>
                  <p
                    className={`text-sm font-mono font-semibold ${
                      positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                    }`}
                  >
                    {fmtUsd(position.currentValue)}
                  </p>
                </div>
              </div>

              {/* PnL */}
              <div
                className={`glass rounded-xl p-3 border ${
                  positive
                    ? "border-[var(--success)]/30"
                    : "border-[var(--danger)]/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--text-muted)]">Profit / Loss</span>
                  <span
                    className={`text-lg font-bold font-mono ${
                      positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                    }`}
                  >
                    {positive ? "+" : ""}${position.pnlUsd.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Market data */}
              {(position.mcap != null || position.liquidity != null) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                      Market Data
                    </p>
                 
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {position.mcap != null && (
                      <div className="glass rounded-xl p-3">
                        <div className="flex items-center gap-1.5 mb-1">
                          <IoPulse className="text-[var(--primary)] text-xs" />
                          <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                            Market Cap
                          </p>
                        </div>
                        <p className="text-sm font-mono text-white">
                          {fmtUsd(position.mcap)}
                        </p>
                      </div>
                    )}
                    {position.liquidity != null && (
                      <div className="glass rounded-xl p-3">
                        <div className="flex items-center gap-1.5 mb-1">
                          <IoWater className="text-[var(--primary)] text-xs" />
                          <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                            Liquidity
                          </p>
                        </div>
                        <p className="text-sm font-mono text-white">
                          {fmtUsd(position.liquidity)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Opened at */}
              <div className="flex items-center gap-2 text-[11px] text-[var(--text-dim)]">
                <IoTime />
                <span>
                  Opened{" "}
                  {new Date(position.opened_at).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            {/* Close position */}
            <div className="p-4 border-t border-[var(--border)]">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                className="w-full py-3 bg-[var(--danger)]/15 hover:bg-[var(--danger)]/25
                           text-[var(--danger)] border border-[var(--danger)]/40
                           font-bold rounded-xl transition-colors
                           inline-flex items-center justify-center gap-2"
              >
                <IoArrowDownCircle className="text-lg" />
                Close Position
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}