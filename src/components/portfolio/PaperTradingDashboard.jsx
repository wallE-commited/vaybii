"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoRefresh, IoRocket, IoAlertCircle } from "react-icons/io5";
import { fmtUsd, fmtPnl, fmtPrice } from "@/lib/format";
import PaperTokenImporter from "./PaperTokenImporter";

function formatTime(ts) {
  try {
    return new Date(ts).toLocaleString(undefined, {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function PaperTradingDashboard({
  paperTrade,
  trendingTokens = [],
  trendingLoading = false,
}) {
  const {
    started, startAccount,
    balanceUsd, positions, history, pricingLoading,
    closePosition, reset,
    totalPortfolio, totalPnl,
    winRate, winCount, lossCount, startingBalance,
  } = paperTrade;

  const [showReset, setShowReset] = useState(false);

  if (!started) {
    return (
      <div className="glass rounded-2xl p-8 text-center space-y-3">
        <IoRocket className="text-4xl text-[var(--primary)] mx-auto" />
        <p className="text-sm font-semibold text-white">Start Paper Trading</p>
        <p className="text-xs text-[var(--text-dim)] max-w-xs mx-auto">
          Activate a simulated $10,000 balance to practice trading with virtual
          funds. No real money involved.
        </p>
        <button
          onClick={startAccount}
          className="mt-2 px-6 py-2.5 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl
                     hover:brightness-110 transition-all shadow-[0_0_20px_rgba(87,54,255,0.35)]"
        >
          Activate $10,000
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="glass rounded-xl p-3">
            <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">Portfolio</p>
            <p className="text-sm font-bold font-mono text-white">{fmtUsd(totalPortfolio)}</p>
            <p className="text-[9px] text-[var(--text-dim)] mt-0.5">
              from {fmtUsd(startingBalance)}
            </p>
          </div>
          <div className="glass rounded-xl p-3">
            <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">Total PnL</p>
            <p className={`text-sm font-bold font-mono ${
              totalPnl >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"
            }`}>
              {fmtPnl(totalPnl)}
            </p>
            <p className="text-[9px] text-[var(--text-dim)] mt-0.5">
              {((totalPnl / startingBalance) * 100).toFixed(2)}%
            </p>
          </div>
          <div className="glass rounded-xl p-3">
            <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">Win Rate</p>
            <p className="text-sm font-bold font-mono text-white">
              {winCount + lossCount > 0 ? `${winRate.toFixed(0)}%` : "—"}
            </p>
            <p className="text-[9px] text-[var(--text-dim)] mt-0.5">
              {winCount}W / {lossCount}L
            </p>
          </div>
          <div className="glass rounded-xl p-3">
            <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">Open</p>
            <p className="text-sm font-bold font-mono text-white">{positions.length}</p>
            <p className="text-[9px] text-[var(--text-dim)] mt-0.5">
              {fmtUsd(balanceUsd)} idle
            </p>
          </div>
        </div>

        <PaperTokenImporter
          paperTrade={paperTrade}
          trendingTokens={trendingTokens}
          loading={trendingLoading}
        />

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-white">
              Open Positions{" "}
              <span className="text-xs text-[var(--text-dim)]">({positions.length})</span>
            </h3>
            {pricingLoading && (
              <span className="text-[10px] text-[var(--text-dim)] flex items-center gap-1">
                <IoRefresh className="animate-spin" /> updating
              </span>
            )}
          </div>
          {positions.length === 0 ? (
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-xs text-[var(--text-muted)]">No open positions</p>
              <p className="text-[10px] text-[var(--text-dim)] mt-1">
                Buy a token above to open your first paper position
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {positions.map((p, i) => {
                const positive = p.pnlUsd >= 0;
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="glass rounded-xl p-3 flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-full bg-[var(--primary)]/15 overflow-hidden flex items-center justify-center shrink-0">
                      {p.icon ? (
                        <img
                          src={p.icon}
                          alt=""
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = "none"; }}
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-[var(--primary)]">
                          {(p.symbol ?? "?").slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white truncate">{p.symbol}</p>
                      <p className="text-[10px] text-[var(--text-dim)] font-mono truncate">
                        Entry ${fmtPrice(p.entry_price_usd)} → ${fmtPrice(p.currentPrice)}
                      </p>
                      <p className="text-[10px] text-[var(--text-dim)] mt-0.5">
                        Spent {fmtUsd(p.usd_spent)} · Now {fmtUsd(p.currentValue)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-semibold font-mono ${
                        positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                      }`}>
                        {fmtPnl(p.pnlUsd)}
                      </p>
                      <p className={`text-[10px] font-mono ${
                        positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                      }`}>
                        {positive ? "+" : ""}{p.pnlPct.toFixed(2)}%
                      </p>
                    </div>
                    <button
                      onClick={() => closePosition(p.id)}
                      className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg
                                 bg-[var(--danger)]/15 text-[var(--danger)]
                                 border border-[var(--danger)]/30
                                 hover:bg-[var(--danger)]/25 transition-colors shrink-0"
                    >
                      Close
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-2">
            Trade History{" "}
            <span className="text-xs text-[var(--text-dim)]">({history.length})</span>
          </h3>
          {history.length === 0 ? (
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-xs text-[var(--text-muted)]">No closed trades yet</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {history.slice(0, 25).map((h) => {
                const positive = (h.pnl_usd || 0) >= 0;
                return (
                  <div key={h.id} className="glass rounded-lg p-2.5 flex items-center gap-3 text-xs">
                    <div className="w-6 h-6 rounded-full bg-white/5 overflow-hidden flex items-center justify-center shrink-0">
                      {h.icon ? (
                        <img
                          src={h.icon}
                          alt=""
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = "none"; }}
                        />
                      ) : (
                        <span className="text-[8px] font-bold text-[var(--text-dim)]">
                          {(h.symbol ?? "?").slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-white truncate">{h.symbol}</p>
                      <p className="text-[10px] text-[var(--text-dim)]">{formatTime(h.closed_at)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`font-mono ${
                        positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                      }`}>
                        {fmtPnl(h.pnl_usd || 0)}
                      </p>
                      <p className={`text-[10px] font-mono ${
                        positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                      }`}>
                        {positive ? "+" : ""}{(h.pnl_pct || 0).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {(history.length > 0 || positions.length > 0) && (
          <button
            onClick={() => setShowReset(true)}
            className="w-full py-2 text-xs text-[var(--text-muted)] glass rounded-xl
                       hover:border-[var(--danger)]/40 transition-colors"
          >
            Reset paper account
          </button>
        )}
      </div>

      {/* Custom reset confirmation modal */}
      <AnimatePresence>
        {showReset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowReset(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-sm rounded-2xl p-5"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--danger)]/15 flex items-center justify-center shrink-0">
                  <IoAlertCircle className="text-[var(--danger)] text-xl" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white leading-tight">
                    Reset paper account?
                  </h3>
                  <p className="text-[11px] text-[var(--text-dim)] mt-0.5">
                    This cannot be undone
                  </p>
                </div>
              </div>

              <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-5">
                All open positions and trade history will be cleared, and your
                balance will reset to {fmtUsd(startingBalance)}.
              </p>

              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowReset(false)}
                  className="flex-1 py-2.5 text-sm font-semibold text-white glass rounded-xl hover:border-[var(--border)] transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    reset();
                    setShowReset(false);
                  }}
                  className="flex-1 py-2.5 text-sm font-bold text-white bg-[var(--danger)] rounded-xl
                             hover:brightness-110 transition-all shadow-[0_0_16px_rgba(255,92,92,0.3)]"
                >
                  Reset
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}