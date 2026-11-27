"use client";

import { motion } from "framer-motion";
import { IoTrendingUp, IoRefresh, IoAlertCircle } from "react-icons/io5";
import { fmtUsd, fmtPrice } from "@/lib/format";

const SkeletonCard = () => (
  <div className="glass p-4 rounded-2xl space-y-3">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-white/10 animate-pulse" />
      <div className="space-y-1.5 flex-1">
        <div className="h-3 w-20 bg-white/10 rounded animate-pulse" />
        <div className="h-2 w-12 bg-white/5 rounded animate-pulse" />
      </div>
    </div>
    <div className="h-12 bg-white/5 rounded animate-pulse" />
  </div>
);

const TokenCard = ({ token, onClick, index }) => {
  const change = token.stats24h?.priceChange;
  const positive = change == null || change >= 0;

  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick?.(token)}
      className="glass p-4 rounded-2xl flex flex-col gap-3 text-left w-full
                 hover:border-[var(--primary)]/40 hover:shadow-[0_0_20px_rgba(87,54,255,0.15)]
                 transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[var(--primary)]/20 flex items-center justify-center overflow-hidden shrink-0">
          {token.icon ? (
            <img src={token.icon} alt="" className="w-full h-full object-cover"
                 onError={(e) => { e.target.style.display = "none"; }} />
          ) : (
            <span className="text-[10px] font-bold text-[var(--primary)]">
              {token.symbol?.slice(0, 2) ?? "?"}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white truncate">{token.name}</p>
          <p className="text-xs text-[var(--text-dim)]">{token.symbol}</p>
        </div>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
          positive
            ? "bg-[var(--success)]/15 text-[var(--success)]"
            : "bg-[var(--danger)]/15 text-[var(--danger)]"
        }`}>
          {positive ? "+" : ""}{change?.toFixed(1) ?? "0.0"}%
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-[var(--text-dim)]">Price</p>
          <p className="text-white font-mono">${fmtPrice(token.usdPrice ?? 0)}</p>
        </div>
        <div>
          <p className="text-[var(--text-dim)]">Liquidity</p>
          <p className="text-white font-mono">{fmtUsd(token.liquidity ?? 0)}</p>
        </div>
        <div>
          <p className="text-[var(--text-dim)]">Market Cap</p>
          <p className="text-white font-mono">{fmtUsd(token.mcap ?? 0)}</p>
        </div>
        <div>
          <p className="text-[var(--text-dim)]">Holders</p>
          <p className="text-white font-mono">
            {token.holderCount?.toLocaleString() ?? "—"}
          </p>
        </div>
      </div>
    </motion.button>
  );
};

export default function TrendingMemecoins({
  tokens,
  loading,
  error,
  onSelect,
  onRefresh,
  onSeeAll,
  limit,
}) {
  const list = limit ? tokens.slice(0, limit) : tokens;

  return (
    <div>
      

      {loading && list.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[0, 1].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : error ? (
        <div className="glass rounded-2xl p-6 text-center">
          <IoAlertCircle className="text-3xl text-[var(--danger)] mx-auto mb-2" />
          <p className="text-sm text-[var(--danger)]">{error}</p>
          {onRefresh && (
            <button onClick={onRefresh} className="mt-3 text-xs text-white glass px-3 py-1.5 rounded-lg">
              Retry
            </button>
          )}
        </div>
      ) : list.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center">
          <p className="text-sm text-[var(--text-muted)]">No trending tokens right now</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {list.map((token, i) => (
            <TokenCard key={token.id} token={token} onClick={onSelect} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}