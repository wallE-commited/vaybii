"use client";

import { motion } from "framer-motion";
import { IoRefresh, IoRocket } from "react-icons/io5";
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

      {/* Importer + buy */}
      <PaperTokenImporter
        paperTrade={paperTrade}
        trendingTokens={trendingTokens}
        loading={trendingLoading}
      />

      {/* Open positions */}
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
                      Entry ${fmtPrice(p.entryPriceUsd)} → ${fmtPrice(p.currentPrice)}
                    </p>
                    <p className="text-[10px] text-[var(--text-dim)] mt-0.5">
                      Spent {fmtUsd(p.usdSpent)} · Now {fmtUsd(p.currentValue)}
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

      {/* History */}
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
              const positive = h.pnlUsd >= 0;
              return (
                <div
                  key={h.id}
                  className="glass rounded-lg p-2.5 flex items-center gap-3 text-xs"
                >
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
                    <p className="text-[10px] text-[var(--text-dim)]">
                      {formatTime(h.closedAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-mono ${
                      positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                    }`}>
                      {fmtPnl(h.pnlUsd)}
                    </p>
                    <p className={`text-[10px] font-mono ${
                      positive ? "text-[var(--success)]" : "text-[var(--danger)]"
                    }`}>
                      {positive ? "+" : ""}{h.pnlPct.toFixed(2)}%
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
          onClick={() => {
            if (
              confirm(
                "Reset your paper account? Clears balance, positions, and history."
              )
            ) {
              reset();
            }
          }}
          className="w-full py-2 text-xs text-[var(--text-muted)] glass rounded-xl
                     hover:border-[var(--danger)]/40 transition-colors"
        >
          Reset paper account
        </button>
      )}
    </div>
  );
}