"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoSearch, IoClose, IoAlertCircle, IoWallet,
} from "react-icons/io5";
import { useTokenSearch } from "@/hooks/useTokenSearch";
import { fmtUsd, fmtPrice } from "@/lib/format";

export default function TokenSearchModal({
  isOpen,
  onClose,
  onSelect,
  requireWallet = false,
  walletConnected = true,
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const { results, pending, error } = useTokenSearch({ query, delay: 2000 });

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const walletBlocked = requireWallet && !walletConnected;
  const trimmed = query.trim();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[250] flex items-start justify-center
                     bg-black/70 backdrop-blur-sm pt-20 sm:pt-28 px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-strong w-full max-w-xl rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Input row */}
            <div className="flex items-center gap-3 p-4 border-b border-[var(--border)]">
              <IoSearch className="text-[var(--text-dim)] text-lg shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tokens by name, symbol, or mint…"
                className="flex-1 bg-transparent text-white text-sm outline-none
                           placeholder:text-[var(--text-dim)]"
                disabled={walletBlocked}
              />
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)]
                           transition-colors shrink-0"
                aria-label="Close"
              >
                <IoClose className="text-lg" />
              </button>
            </div>

            {/* Body — order matters: pending first so spinner starts on keystroke */}
            <div className="max-h-[60vh] overflow-y-auto">
              {walletBlocked ? (
                <div className="p-8 text-center space-y-2">
                  <IoWallet className="text-4xl text-[var(--primary)] mx-auto" />
                  <p className="text-sm text-white font-semibold">
                    Connect wallet to use this feature
                  </p>
                  <p className="text-xs text-[var(--text-dim)]">
                    You need an active wallet to search and trade tokens.
                  </p>
                </div>
              ) : pending ? (
                <div className="p-4 space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-2">
                      <div className="w-9 h-9 rounded-full bg-white/10 animate-pulse" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 w-32 bg-white/10 rounded animate-pulse" />
                        <div className="h-2 w-20 bg-white/5 rounded animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="p-6 text-center">
                  <IoAlertCircle className="text-3xl text-[var(--danger)] mx-auto mb-2" />
                  <p className="text-sm text-[var(--danger)]">{error}</p>
                </div>
              ) : trimmed.length < 2 ? (
                <div className="p-6 text-center">
                  <p className="text-xs text-[var(--text-dim)]">
                    Type at least 2 characters to search
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-[var(--text-muted)]">No tokens found</p>
                  <p className="text-xs text-[var(--text-dim)] mt-1">
                    Try a different name, symbol, or mint address
                  </p>
                </div>
              ) : (
                <div className="p-2">
                  {results.map((token, i) => {
                    const change = token.stats24h?.priceChange;
                    const positive = change == null || change >= 0;
                    return (
                      <motion.button
                        key={token.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02, duration: 0.15 }}
                        onClick={() => { onSelect?.(token); onClose(); }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl
                                   hover:bg-white/5 transition-colors text-left"
                      >
                        <div className="w-9 h-9 rounded-full bg-[var(--primary)]/15 border
                                        border-[var(--primary)]/25 flex items-center justify-center
                                        overflow-hidden shrink-0">
                          {token.icon ? (
                            <img
                              src={token.icon}
                              alt=""
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.style.display = "none"; }}
                            />
                          ) : (
                            <span className="text-[10px] font-bold text-[var(--primary)]">
                              {(token.symbol ?? "?").slice(0, 2)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold text-white truncate">
                              {token.name ?? "Unknown"}
                            </p>
                            <span className="text-xs text-[var(--text-dim)]">
                              {token.symbol}
                            </span>
                          </div>
                          <p className="text-[10px] text-[var(--text-dim)] truncate">
                            MC {fmtUsd(token.mcap ?? 0)} · L {fmtUsd(token.liquidity ?? 0)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-mono text-white">
                            ${fmtPrice(token.usdPrice ?? 0)}
                          </p>
                          {change != null && (
                            <p className={`text-[10px] font-mono ${
                              positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                            }`}>
                              {positive ? "+" : ""}{change.toFixed(1)}%
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer — static, no spinner */}
            <div className="px-4 py-2 border-t border-[var(--border)] flex items-center justify-end
                            text-[10px] text-[var(--text-dim)]">
              
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}