"use client";

import { useState } from "react";
import {
  IoClose, IoPeople, IoChatbubbles, IoSend,
  IoArrowUpCircle, IoArrowDownCircle, IoAlertCircle,
} from "react-icons/io5";
import Sparkline from "./Sparkline";
import { useTokenHolders } from "@/hooks/useTokenHolders";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useSolBalance } from "@/hooks/useSolBalance";
import { useSettings } from "@/context/SettingsContext";
import { fmtUsd, fmtPrice, shorten } from "@/lib/format";

export default function MemeDetailModal({ coin, chatMessages = [], onClose, onBuy, onSell }) {
  const [message, setMessage] = useState("");
  const { holders, loading: holdersLoading } = useTokenHolders(coin?.id);

  const { isConnected, walletAddress } = useWalletConnection();
  const { balanceSol, loading: balanceLoading } = useSolBalance(walletAddress);
  const { minBalance } = useSettings();
  const belowMin = isConnected && !balanceLoading && balanceSol < minBalance;

  if (!coin) return null;

  const change = coin.stats24h?.priceChange ?? 0;
  const positive = change >= 0;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass-strong w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[var(--primary)]/20 flex items-center justify-center overflow-hidden shrink-0">
              {coin.icon ? (
                <img src={coin.icon} alt="" className="w-full h-full object-cover"
                     onError={(e) => { e.target.style.display = "none"; }} />
              ) : (
                <span className="text-sm font-bold text-[var(--primary)]">
                  {coin.symbol?.slice(0, 2) ?? "?"}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold text-white truncate">
                {coin.name ?? "Unknown token"}
              </p>
              <p className="text-xs text-[var(--text-dim)]">{coin.symbol ?? "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-mono text-white">${fmtPrice(coin.usdPrice ?? 0)}</p>
              <p className={`text-xs font-semibold ${positive ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>
                {positive ? "+" : ""}{change.toFixed(1)}%
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
              aria-label="Close"
            >
              <IoClose className="text-xl" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: "Market Cap", value: fmtUsd(coin.mcap ?? 0) },
              { label: "Liquidity", value: fmtUsd(coin.liquidity ?? 0) },
              { label: "Holders", value: coin.holderCount?.toLocaleString() ?? "—" },
              { label: "FDV", value: fmtUsd(coin.fdv ?? 0) },
            ].map((s) => (
              <div key={s.label} className="glass p-3 rounded-xl">
                <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">{s.label}</p>
                <p className="text-sm font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <IoPeople className="text-[var(--primary)]" />
              <h3 className="text-sm font-semibold text-white">Top Holders</h3>
            </div>
            {holdersLoading ? (
              <div className="space-y-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-9 glass rounded-lg animate-pulse" />
                ))}
              </div>
            ) : holders.length === 0 ? (
              <p className="text-xs text-[var(--text-dim)] py-2">Holder data unavailable</p>
            ) : (
              <div className="space-y-1.5">
                {holders.slice(0, 10).map((h, i) => (
                  <div key={h.address} className="flex items-center justify-between p-2.5 glass rounded-lg text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[var(--text-dim)] w-5">#{i + 1}</span>
                      <span className="font-mono text-white truncate">{shorten(h.address)}</span>
                    </div>
                    <span className="text-white font-mono shrink-0">
                      {h.uiAmountString
                        ? Number(h.uiAmountString).toLocaleString()
                        : (h.amount ?? 0).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <IoChatbubbles className="text-[var(--primary)]" />
              <h3 className="text-sm font-semibold text-white">Live Chat</h3>
            </div>
            <div className="glass rounded-2xl p-3 space-y-2 max-h-40 overflow-y-auto">
              {chatMessages.length === 0 ? (
                <p className="text-xs text-[var(--text-dim)] text-center py-2">No messages yet</p>
              ) : (
                chatMessages.map((m) => (
                  <div key={m.id} className="flex gap-2 text-xs">
                    <span className="font-mono text-[var(--primary)] shrink-0">{m.user}</span>
                    <span className="text-[var(--text-muted)] flex-1">{m.message}</span>
                    <span className="text-[var(--text-dim)] shrink-0">{m.time}</span>
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Say something..."
                className="flex-1 h-9 px-3 text-sm bg-transparent border border-[var(--border)] rounded-lg text-white outline-none focus:border-[var(--primary)]/60 transition-colors"
              />
              <button
                className="p-2 bg-[var(--primary)] hover:brightness-110 rounded-lg text-white transition-all"
                aria-label="Send"
              >
                <IoSend className="text-sm" />
              </button>
            </div>
          </div>
        </div>

        {/* Min balance hint above buy/sell */}
        {belowMin && (
          <div className="px-4 pb-1 flex items-center gap-2 text-xs text-[var(--danger)]">
            <IoAlertCircle className="text-base shrink-0" />
            <span>
              Minimum <span className="text-white font-mono">{minBalance} SOL</span> required to trade
            </span>
          </div>
        )}

        <div className="p-4 border-t border-[var(--border)] flex gap-2 shrink-0">
          <button
            onClick={() => onBuy?.(coin)}
            className="flex-1 py-3 bg-[var(--success)] hover:brightness-110 text-black font-bold rounded-xl transition-all inline-flex items-center justify-center gap-2"
          >
            <IoArrowUpCircle /> Buy
          </button>
          <button
            onClick={() => onSell?.(coin)}
            className="flex-1 py-3 bg-[var(--danger)]/15 hover:bg-[var(--danger)]/25 text-[var(--danger)] border border-[var(--danger)]/40 font-bold rounded-xl transition-all inline-flex items-center justify-center gap-2"
          >
            <IoArrowDownCircle /> Sell
          </button>
        </div>
      </div>
    </div>
  );
}