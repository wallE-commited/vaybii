"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  IoPeople, IoRefresh, IoAlertCircle, IoLogoTwitter,
  IoCopy, IoCheckmark,
} from "react-icons/io5";
import { fmtUsd, fmtPnl, shorten } from "@/lib/format";

const SkeletonRow = () => (
  <div className="flex items-center gap-3 p-3 glass rounded-xl">
    <div className="w-6 h-3 bg-white/10 rounded animate-pulse" />
    <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
    <div className="flex-1 space-y-1.5">
      <div className="h-3 w-24 bg-white/10 rounded animate-pulse" />
      <div className="h-2 w-16 bg-white/5 rounded animate-pulse" />
    </div>
    <div className="h-4 w-16 bg-white/10 rounded animate-pulse" />
  </div>
);

const TraderRow = ({ trader, index }) => {
  const [copied, setCopied] = useState(false);

  const m = trader.metrics ?? {};
  const realized = m.realizedPnlUsd ?? 0;
  const unrealized = m.unrealizedPnlUsd ?? 0;
  const total = realized + unrealized;
  const positive = total >= 0;
  const winRate = m.winRate ?? 0;
  const labels = trader.accountLabels ?? [];
  const display = trader.accountName || shorten(trader.accountAddress);
  const bestToken = m.bestPerformingToken;

  const handleCopy = (e) => {
    e.stopPropagation();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const rankStyle =
    index === 0
      ? {
          bg: "linear-gradient(135deg, #FFE27A 0%, #F5C542 55%, #B8860B 100%)",
          text: "text-[#2a1a00]",
          glow: "shadow-[0_0_10px_rgba(245,197,66,0.5)]",
        }
      : index === 1
      ? {
          bg: "linear-gradient(135deg, #E8E8EA 0%, #B8BCC2 55%, #7A7E85 100%)",
          text: "text-[#1a1c1f]",
          glow: "shadow-[0_0_10px_rgba(184,188,194,0.4)]",
        }
      : index === 2
      ? {
          bg: "linear-gradient(135deg, #F0B27A 0%, #CD7F32 55%, #7A4A1B 100%)",
          text: "text-[#2a1500]",
          glow: "shadow-[0_0_10px_rgba(205,127,50,0.4)]",
        }
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      className="flex items-center gap-3 p-3 glass rounded-xl
                 hover:border-[var(--primary)]/30 transition-colors"
    >
      {rankStyle ? (
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center
                      text-[10px] font-bold shrink-0 ${rankStyle.text} ${rankStyle.glow}`}
          style={{ background: rankStyle.bg }}
        >
          {index + 1}
        </div>
      ) : (
        <div className="w-6 h-6 flex items-center justify-center text-[11px]
                        text-[var(--text-dim)] font-mono shrink-0">
          #{index + 1}
        </div>
      )}

      {trader.accountLogoUrl ? (
        <img
          src={trader.accountLogoUrl}
          alt=""
          className="w-8 h-8 rounded-full object-cover shrink-0 bg-white/5"
          onError={(e) => { e.target.style.display = "none"; }}
        />
      ) : bestToken?.tokenLogoUrl ? (
        <div className="relative w-8 h-8 shrink-0">
          <div className="w-8 h-8 rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/25
                          flex items-center justify-center text-[10px] font-bold text-[var(--primary)]">
            {(trader.accountAddress ?? "?").slice(0, 2).toUpperCase()}
          </div>
          <img
            src={bestToken.tokenLogoUrl}
            alt=""
            className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full
                       object-cover border border-[var(--bg)] bg-white/5"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        </div>
      ) : (
        <div className="w-8 h-8 rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/25
                        flex items-center justify-center text-[10px] font-bold text-[var(--primary)] shrink-0">
          {(trader.accountAddress ?? "?").slice(0, 2).toUpperCase()}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-white truncate font-mono">
            {display}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className={`p-1 rounded transition-colors shrink-0 ${
              copied
                ? "text-[var(--success)]"
                : "text-[var(--text-dim)] hover:text-white"
            }`}
            aria-label={copied ? "Copied" : "Copy address"}
            title={copied ? "Copied" : "Copy address"}
          >
            {copied ? <IoCheckmark size={12} /> : <IoCopy size={12} />}
          </button>
          {trader.accountTwitterUrl && (
            <a
              href={trader.accountTwitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-dim)] hover:text-[var(--primary)] transition-colors shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <IoLogoTwitter className="text-xs" />
            </a>
          )}
        </div>
        {labels.length > 0 ? (
          <div className="flex items-center gap-1 mt-0.5">
            {labels.slice(0, 2).map((label) => (
              <span
                key={label}
                className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--primary)]/15
                           text-[var(--primary)] uppercase tracking-wide"
              >
                {label}
              </span>
            ))}
          </div>
        ) : bestToken ? (
          <p className="text-[10px] text-[var(--text-dim)] truncate">
            via ${bestToken.tokenSymbol}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-3 sm:gap-4 text-xs shrink-0">
        <div className="text-right hidden lg:block">
          <p className="text-[10px] text-[var(--text-dim)]">Volume</p>
          <p className="font-mono text-white">{fmtUsd(m.tradesVolumeUsd ?? 0)}</p>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-[10px] text-[var(--text-dim)]">Trades</p>
          <p className="font-mono text-white">{(m.tradesCount ?? 0).toLocaleString()}</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-[10px] text-[var(--text-dim)]">Win</p>
          <p className={`font-mono font-semibold ${
            winRate >= 70 ? "text-[var(--success)]" :
            winRate >= 40 ? "text-white" :
                            "text-[var(--danger)]"
          }`}>
            {winRate.toFixed(0)}%
          </p>
        </div>
        <div className="text-right min-w-[72px]">
          <p className="text-[10px] text-[var(--text-dim)]">PnL</p>
          <p className={`font-mono font-semibold ${positive ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>
            {fmtPnl(total)}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default function TopTraders({
  traders,
  loading,
  error,
  onRefresh,
  onSeeAll,
  limit,
}) {
  const safe = traders ?? [];
  const list = limit ? safe.slice(0, limit) : safe;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <IoPeople className="text-[var(--primary)] text-lg" />
          <h2 className="text-base font-bold text-white">Top Traders</h2>
        </div>
      </div>

      {loading && list.length === 0 ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => <SkeletonRow key={i} />)}
        </div>
      ) : error ? (
        <div className="glass rounded-2xl p-6 text-center">
          <IoAlertCircle className="text-3xl text-[var(--danger)] mx-auto mb-2" />
          <p className="text-sm text-[var(--danger)]">{error}</p>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="mt-3 text-xs text-white glass px-3 py-1.5 rounded-lg"
            >
              Retry
            </button>
          )}
        </div>
      ) : list.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center">
          <p className="text-sm text-[var(--text-muted)]">No trader data available</p>
        </div>
      ) : (
        <div className="space-y-2">
          {list.map((trader, i) => (
            <TraderRow
              key={trader.accountAddress ?? `trader-${i}`}
              trader={trader}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}