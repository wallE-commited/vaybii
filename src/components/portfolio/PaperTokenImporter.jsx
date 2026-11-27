"use client";

import { useState } from "react";
import {
  IoSearch, IoCheckmark, IoClose, IoAlertCircle,
} from "react-icons/io5";
import { fmtUsd, fmtPrice } from "@/lib/format";

export default function PaperTokenImporter({
  paperTrade,
  trendingTokens = [],
  loading = false,
}) {
  const [search, setSearch] = useState("");
  const [buyingMint, setBuyingMint] = useState(null);
  const [buyAmount, setBuyAmount] = useState("");
  const [lastAction, setLastAction] = useState(null);

  const filtered = trendingTokens
    .filter((t) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return (
        t.name?.toLowerCase().includes(s) ||
        t.symbol?.toLowerCase().includes(s) ||
        t.id?.toLowerCase().includes(s)
      );
    })
    .slice(0, 25);

  const flash = (type, message) => {
    setLastAction({ type, message });
    if (type === "success") setTimeout(() => setLastAction(null), 2500);
  };

  const handleBuy = (token) => {
    const usdAmount = parseFloat(buyAmount);
    if (!usdAmount || usdAmount <= 0) {
      flash("error", "Enter a valid amount");
      return;
    }
    if (usdAmount > paperTrade.balanceUsd) {
      flash("error", "Insufficient balance");
      return;
    }
    if (!token.usdPrice || token.usdPrice <= 0) {
      flash("error", "No price available for this token");
      return;
    }
    const success = paperTrade.openPosition({
      mint: token.id,
      symbol: token.symbol,
      name: token.name,
      icon: token.icon,
      decimals: token.decimals ?? 9,
      entryPriceUsd: token.usdPrice,
      usdAmount,
    });
    if (success) {
      flash("success", `Bought ${fmtUsd(usdAmount)} of ${token.symbol}`);
      setBuyingMint(null);
      setBuyAmount("");
    } else {
      flash("error", "Purchase failed");
    }
  };

  return (
    <div className="glass rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Buy Tokens</h3>
        <span className="text-xs text-[var(--text-dim)]">
          Available:{" "}
          <span className="text-white font-mono">{fmtUsd(paperTrade.balanceUsd)}</span>
        </span>
      </div>

      <div className="relative">
        <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, symbol, or mint..."
          className="w-full h-10 pl-9 pr-3 text-sm bg-transparent border border-[var(--border)] rounded-lg text-white outline-none focus:border-[var(--primary)]/60 transition-colors"
        />
      </div>

      {lastAction && (
        <div
          className={`text-xs p-2 rounded-lg flex items-center gap-2 ${
            lastAction.type === "success"
              ? "bg-[var(--success)]/15 text-[var(--success)]"
              : "bg-[var(--danger)]/15 text-[var(--danger)]"
          }`}
        >
          {lastAction.type === "success" ? <IoCheckmark /> : <IoAlertCircle />}
          {lastAction.message}
        </div>
      )}

      {loading ? (
        <div className="space-y-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 glass rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-[var(--text-dim)] text-center py-4">
          No tokens found
        </p>
      ) : (
        <div className="space-y-1.5 max-h-96 overflow-y-auto">
          {filtered.map((token) => (
            <div key={token.id} className="glass rounded-lg">
              <div className="flex items-center gap-2 p-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--primary)]/15 overflow-hidden flex items-center justify-center shrink-0">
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
                  <p className="text-sm font-semibold text-white truncate">{token.symbol}</p>
                  <p className="text-[10px] text-[var(--text-dim)] truncate">{token.name}</p>
                </div>
                <div className="text-right shrink-0 mr-1">
                  <p className="text-xs font-mono text-white">${fmtPrice(token.usdPrice ?? 0)}</p>
                </div>

                {buyingMint === token.id ? (
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      value={buyAmount}
                      onChange={(e) => setBuyAmount(e.target.value)}
                      placeholder="USD"
                      autoFocus
                      className="w-20 h-8 px-2 text-xs bg-transparent border border-[var(--border)] rounded-lg text-white outline-none focus:border-[var(--primary)]/60"
                    />
                    <button
                      onClick={() => handleBuy(token)}
                      className="p-1.5 bg-[var(--success)] text-black rounded-lg hover:brightness-110 transition-all"
                      aria-label="Confirm buy"
                    >
                      <IoCheckmark />
                    </button>
                    <button
                      onClick={() => { setBuyingMint(null); setBuyAmount(""); }}
                      className="p-1.5 bg-white/5 text-[var(--text-dim)] rounded-lg hover:bg-white/10 transition-colors"
                      aria-label="Cancel"
                    >
                      <IoClose />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setBuyingMint(token.id); setBuyAmount(""); }}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--primary)] text-white hover:brightness-110 transition-all shrink-0"
                  >
                    Buy
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}