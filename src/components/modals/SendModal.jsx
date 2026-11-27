"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose, IoPaperPlane, IoGlobeOutline, IoAlertCircle, IoChevronDown,
} from "react-icons/io5";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const USDT_MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";

const COMMON_TOKENS = [
  {
    mint: SOL_MINT, symbol: "SOL", name: "Solana", decimals: 9,
    icon: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png",
  },
  {
    mint: USDC_MINT, symbol: "USDC", name: "USD Coin", decimals: 6,
    icon: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png",
  },
  {
    mint: USDT_MINT, symbol: "USDT", name: "Tether", decimals: 6,
    icon: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB/logo.png",
  },
];

const PROCESSING_MS = 1500;

function isValidSolanaAddress(addr) {
  return typeof addr === "string" && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
}

function TokenPicker({ token, onSelect, options, disabled, formatBalance }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 border
                   border-[var(--border)] hover:border-[var(--primary)]/40 transition-colors
                   disabled:opacity-60 whitespace-nowrap"
      >
        {token?.icon ? (
          <img src={token.icon} alt="" className="w-5 h-5 rounded-full"
               onError={(e) => { e.target.style.display = "none"; }} />
        ) : (
          <div className="w-5 h-5 rounded-full bg-[var(--primary)]/20 flex items-center justify-center
                          text-[9px] font-bold text-[var(--primary)]">
            {(token?.symbol ?? "?").slice(0, 2)}
          </div>
        )}
        <span className="text-sm font-semibold text-white">{token?.symbol ?? "Select"}</span>
        <IoChevronDown className="text-[var(--text-dim)] text-xs" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 top-full mt-1 w-64 glass-strong rounded-xl z-10
                       border border-[var(--border)] overflow-hidden"
          >
            {options.map((opt) => (
              <button
                key={opt.mint}
                type="button"
                onClick={() => { onSelect(opt); setOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-left transition-colors"
              >
                {opt.icon ? (
                  <img src={opt.icon} alt="" className="w-6 h-6 rounded-full"
                       onError={(e) => { e.target.style.display = "none"; }} />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[var(--primary)]/20 flex items-center justify-center
                                  text-[10px] font-bold text-[var(--primary)]">
                    {opt.symbol.slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white font-semibold">{opt.symbol}</p>
                  <p className="text-[10px] text-[var(--text-dim)] truncate">{opt.name}</p>
                </div>
                <span className="text-[10px] font-mono text-[var(--text-dim)] shrink-0">
                  {formatBalance(opt)}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SendModal({
  isOpen, onClose, tokens = [], solBalance = 0,
}) {
  const allTokens = useMemo(() => {
    const merged = [...COMMON_TOKENS];
    for (const t of tokens ?? []) {
      const normalized = {
        mint: t.mint,
        symbol: t.symbol ?? "???",
        name: t.name ?? "Unknown",
        decimals: t.decimals ?? 9,
        icon: t.icon ?? null,
        amount: t.amount ?? 0,
      };
      const existing = merged.find((m) => m.mint === normalized.mint);
      if (existing) {
        existing.amount = normalized.amount;
      } else {
        merged.push(normalized);
      }
    }
    return merged;
  }, [tokens]);

  const [fromToken, setFromToken] = useState(allTokens[0]);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | unavailable

  useEffect(() => {
    if (!isOpen) return;
    setFromToken(allTokens[0]);
    setRecipient("");
    setAmount("");
    setStatus("idle");
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const balanceFor = (token) => {
    if (!token) return 0;
    if (token.mint === SOL_MINT) return solBalance ?? 0;
    return token.amount ?? 0;
  };

  const formatBalance = (token) => {
    const bal = balanceFor(token);
    if (bal <= 0) return "0";
    if (bal < 0.001) return bal.toExponential(2);
    return bal.toLocaleString(undefined, { maximumFractionDigits: 4 });
  };

  const numericAmount = parseFloat(amount) || 0;
  const addressValid = isValidSolanaAddress(recipient);
  const amountValid = numericAmount > 0;
  const canSend = addressValid && amountValid && status === "idle";

  const setPercent = (pct) => {
    const bal = balanceFor(fromToken);
    if (bal <= 0) return;
    setAmount((bal * pct).toFixed(fromToken.decimals > 6 ? 6 : 4));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSend) return;

    setStatus("processing");
    setTimeout(() => setStatus("unavailable"), PROCESSING_MS);
  };

  const handleClose = () => {
    setStatus("idle");
    setRecipient("");
    setAmount("");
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
                <IoPaperPlane className="text-[var(--primary)]" />
                <h2 className="text-base font-bold text-white">Send</h2>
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
                  Outbound transfers aren't supported in your area yet. We're
                  working on adding more regions — check back soon.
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
              <form onSubmit={handleSubmit} className="p-4 space-y-3">
                {/* Recipient */}
                <div>
                  <label className="text-xs text-[var(--text-dim)] mb-1 block">
                    Recipient address
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value.trim())}
                    placeholder="Paste a Solana address"
                    className={`w-full h-11 px-3 text-sm font-mono bg-transparent
                               border rounded-xl text-white outline-none transition-colors
                               focus:border-[var(--primary)]/60 ${
                      recipient && !addressValid
                        ? "border-[var(--danger)]/60"
                        : "border-[var(--border)]"
                    }`}
                  />
                  {recipient && !addressValid && (
                    <p className="text-[10px] text-[var(--danger)] mt-1">
                      Not a valid Solana address
                    </p>
                  )}
                </div>

                {/* Amount + token */}
                <div className="glass rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                      Amount
                    </p>
                    <p className="text-[10px] text-[var(--text-dim)]">
                      Balance: <span className="text-white font-mono">{formatBalance(fromToken)}</span> {fromToken.symbol}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
                      placeholder="0.00"
                      className="flex-1 min-w-0 bg-transparent text-2xl font-mono text-white outline-none
                                 placeholder:text-[var(--text-dim)]"
                    />
                    <TokenPicker
                      token={fromToken}
                      onSelect={setFromToken}
                      options={allTokens}
                      disabled={status !== "idle"}
                      formatBalance={formatBalance}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {[0.25, 0.5, 0.75].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPercent(p)}
                        className="py-1 rounded-lg text-[11px] font-semibold glass
                                   hover:border-[var(--primary)]/40 transition-colors"
                      >
                        {p * 100}%
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPercent(1)}
                      className="py-1 rounded-lg text-[11px] font-semibold glass
                                 hover:border-[var(--primary)]/40 transition-colors"
                    >
                      Max
                    </button>
                  </div>
                </div>

                {/* Fee line */}
                <div className="flex items-center justify-between px-1 text-[11px] text-[var(--text-muted)]">
                  <span>Network fee</span>
                  <span className="font-mono text-white">~0.000005 SOL</span>
                </div>

                <button
                  type="submit"
                  disabled={!canSend}
                  className="w-full py-3 bg-[var(--primary)] hover:brightness-110 disabled:opacity-40
                             disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all
                             shadow-[0_0_20px_rgba(87,54,255,0.35)]"
                >
                  {numericAmount > 0
                    ? `Send ${numericAmount} ${fromToken.symbol}`
                    : "Send"}
                </button>

                <p className="text-[10px] text-center text-[var(--text-dim)]">
                  Transactions are irreversible. Double-check the address.
                </p>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}