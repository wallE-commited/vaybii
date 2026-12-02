"use client";

import { motion } from "framer-motion";
import {
  IoWallet, IoRefresh, IoAlertCircle, IoCheckmarkCircle, IoClose,
} from "react-icons/io5";
import { fmtUsd } from "@/lib/format";

const SkeletonRow = () => (
  <div className="flex items-center justify-between p-3 glass rounded-xl">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-white/10 animate-pulse" />
      <div className="space-y-1.5">
        <div className="h-3 w-24 bg-white/10 rounded animate-pulse" />
        <div className="h-2 w-16 bg-white/5 rounded animate-pulse" />
      </div>
    </div>
    <div className="h-4 w-20 bg-white/10 rounded animate-pulse" />
  </div>
);

const TokenRow = ({ token, index, onClosePaper, onPaperClick }) => {
  const label =
    token.symbol ||
    (token.mint ? `${token.mint.slice(0, 4)}...${token.mint.slice(-4)}` : "Unknown");
  const change = token.priceChange24h;
  const positive = change == null || change >= 0;
  const isPaper = token.source === "paper";

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      onClick={isPaper && onPaperClick ? () => onPaperClick(token) : undefined}
      whileHover={isPaper ? { scale: 1.01, borderColor: "rgba(87,54,255,0.4)" } : undefined}
      whileTap={isPaper ? { scale: 0.99 } : undefined}
      className={`flex items-center justify-between p-3 glass rounded-xl gap-3 transition-colors
                  ${isPaper ? "cursor-pointer hover:border-[var(--primary)]/30" : ""}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {token.icon ? (
          <img
            src={token.icon}
            alt=""
            className="w-9 h-9 rounded-full object-cover shrink-0 bg-white/5"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/25
                          flex items-center justify-center text-[10px] font-bold text-[var(--primary)] shrink-0">
            {label.slice(0, 2)}
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-white truncate">{label}</p>
            {token.isVerified && !isPaper && (
              <IoCheckmarkCircle className="text-[var(--primary)] text-xs shrink-0" />
            )}
          </div>
          <p className="text-[10px] text-[var(--text-dim)] truncate">
            {token.name ?? "Unknown token"}
          </p>
        </div>
      </div>

      <div className="text-right shrink-0 flex items-center gap-3">
        <div>
          <p className="text-sm font-mono text-white">
            {Number(token.amount ?? 0).toLocaleString(undefined, { maximumFractionDigits: 4 })}
          </p>
          {token.usdValue > 0 ? (
            <p className="text-[11px] text-[var(--success)] font-mono">
              {fmtUsd(token.usdValue)}
            </p>
          ) : (
            <p className="text-[11px] text-[var(--text-dim)]">No price</p>
          )}
          <div className="flex items-center justify-end gap-2 text-[10px] text-[var(--text-dim)]">
  {isPaper ? (
    <>
      {token.pnlUsd != null && (
        <span
          className={`font-semibold font-mono ${
            token.pnlUsd >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"
          }`}
        >
          {token.pnlUsd >= 0 ? "+" : "-"}{fmtUsd(Math.abs(token.pnlUsd))}
        </span>
      )}
      {change != null && (
        <span className={positive ? "text-[var(--success)]" : "text-[var(--danger)]"}>
          {positive ? "+" : ""}{change.toFixed(2)}%
        </span>
      )}
    </>
  ) : (
    <>
      {token.mcap != null && <span>MC {fmtUsd(token.mcap)}</span>}
      {token.liquidity != null && <span>L {fmtUsd(token.liquidity)}</span>}
      {change != null && (
        <span className={positive ? "text-[var(--success)]" : "text-[var(--danger)]"}>
          {positive ? "+" : ""}{change.toFixed(1)}%
        </span>
      )}
    </>
  )}
</div>
        </div>

        {isPaper && onClosePaper && (
          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: "rgba(255,92,92,0.2)" }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); onClosePaper(token.tradeId); }}
            className="w-7 h-7 rounded-lg bg-[var(--danger)]/10 border border-[var(--danger)]/30
                       text-[var(--danger)] flex items-center justify-center transition-colors shrink-0"
            aria-label="Close paper position"
            title="Close position"
          >
            <IoClose size={14} />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

export default function TokenList({
  tokens, loading, error, onRefresh, onClosePaper, onPaperClick,
}) {
  if (loading && tokens.length === 0) {
    return <div className="space-y-2">{[0, 1, 2].map((i) => <SkeletonRow key={i} />)}</div>;
  }

  if (error) {
    return (
      <div className="py-6 text-center space-y-3">
        <IoAlertCircle className="text-4xl text-[var(--danger)] mx-auto" />
        <p className="text-sm text-[var(--danger)]">{error}</p>
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-white glass rounded-lg
                     hover:border-[var(--primary)]/40 transition-colors"
        >
          <IoRefresh /> Retry
        </button>
      </div>
    );
  }

  const realTokens = tokens.filter((t) => t.source !== "paper");
  const paperTokens = tokens.filter((t) => t.source === "paper");

  if (realTokens.length === 0 && paperTokens.length === 0) {
    return (
      <div className="py-8 text-center">
        <IoWallet className="text-4xl text-[var(--text-dim)] mx-auto mb-2" />
        <p className="text-sm text-[var(--text-muted)]">No tokens yet</p>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          SPL, Token-2022, and paper positions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {realTokens.map((token, i) => (
        <TokenRow key={token.mint} token={token} index={i} />
      ))}

      {realTokens.length > 0 && paperTokens.length > 0 && (
        <div className="flex items-center gap-3 py-3">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider font-medium">
            Paper Positions
          </span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>
      )}

      {paperTokens.map((token, i) => (
        <TokenRow
          key={`paper-${token.tradeId}`}
          token={token}
          index={i}
          onClosePaper={onClosePaper}
          onPaperClick={onPaperClick}
        />
      ))}
    </div>
  );
}