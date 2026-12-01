"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose, IoSwapVertical, IoChevronDown, IoAlertCircle, IoCheckmarkCircle,
} from "react-icons/io5";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useSolBalance } from "@/hooks/useSolBalance";
import { useSettings } from "@/context/SettingsContext";
import { usePaperTrade } from "@/hooks/usePaperTrade";
const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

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

const MOCK_SIGNING = true;

function normalizeToken(t) {
  if (!t) return null;
  return {
    mint: t.mint ?? t.id,
    symbol: t.symbol ?? "???",
    name: t.name ?? "Unknown",
    decimals: t.decimals ?? 9,
    icon: t.icon ?? null,
  };
}

function TokenPicker({ token, onSelect, options, disabled }) {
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
            className="absolute right-0 top-full mt-1 w-56 glass-strong rounded-xl z-10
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
                <div className="min-w-0">
                  <p className="text-sm text-white font-semibold">{opt.symbol}</p>
                  <p className="text-[10px] text-[var(--text-dim)] truncate">{opt.name}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SwapModal({
  isOpen, onClose, initialFrom, initialTo, onSuccess,
}) {
  const { isConnected, walletAddress } = useWalletConnection();
  const { balanceSol, loading: balanceLoading } = useSolBalance(walletAddress);
  const { minBalance } = useSettings();
  const paperTrade = usePaperTrade();
  const belowMin = isConnected && !balanceLoading && balanceSol < minBalance;
  
  const allTokens = useMemo(() => {
    const extra = [normalizeToken(initialFrom), normalizeToken(initialTo)].filter(Boolean);
    const merged = [...COMMON_TOKENS];
    for (const t of extra) {
      if (!merged.find((m) => m.mint === t.mint)) merged.push(t);
    }
    return merged;
  }, [initialFrom, initialTo]);

  const [fromToken, setFromToken] = useState(
    allTokens.find((t) => t.mint === SOL_MINT) ?? allTokens[0]
  );
  const [toToken, setToToken] = useState(
    allTokens.find((t) => t.mint === USDC_MINT) ?? allTokens[1]
  );
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState(null);
  const [quoteStatus, setQuoteStatus] = useState("idle");
  const [quoteError, setQuoteError] = useState(null);
  const [swapStatus, setSwapStatus] = useState("idle");
  const [swapError, setSwapError] = useState(null);
  const [slippageBps, setSlippageBps] = useState(50);

  useEffect(() => {
    if (!isOpen) return;
    const nFrom = normalizeToken(initialFrom);
    const nTo = normalizeToken(initialTo);
    if (nFrom) setFromToken(nFrom);
    if (nTo) setToToken(nTo);
    setAmount("");
    setQuote(null);
    setQuoteStatus("idle");
    setQuoteError(null);
    setSwapStatus("idle");
    setSwapError(null);
  }, [isOpen, initialFrom, initialTo]);

  useEffect(() => {
    if (!isOpen) return;
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !fromToken || !toToken || fromToken.mint === toToken.mint) {
      setQuote(null);
      setQuoteStatus("idle");
      return;
    }

    setQuoteStatus("quoting");
    const timer = setTimeout(async () => {
      try {
        const rawAmount = Math.floor(amt * 10 ** fromToken.decimals).toString();
        const url = `${WORKER_URL}/jupiter/swap/v1/quote?inputMint=${fromToken.mint}` +
                    `&outputMint=${toToken.mint}&amount=${rawAmount}&slippageBps=${slippageBps}`;
        const res = await fetch(url);
        if (res.status === 400 || res.status === 422) {
          setQuoteStatus("no-route");
          setQuote(null);
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setQuote(data);
        setQuoteStatus("ready");
      } catch (err) {
        setQuoteStatus("error");
        setQuoteError(err.message || "Failed to fetch quote");
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [amount, fromToken, toToken, slippageBps, isOpen]);

  const outAmount = quote ? Number(quote.outAmount) / 10 ** toToken.decimals : 0;
  const minReceived = quote ? Number(quote.otherAmountThreshold) / 10 ** toToken.decimals : 0;
  const priceImpact = quote ? Number(quote.priceImpactPct) * 100 : 0;

  const handleFlip = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setAmount("");
    setQuote(null);
    setQuoteStatus("idle");
  };

 const handleConfirm = async () => {
  if (!quote || swapStatus !== "idle" || belowMin) return;
  setSwapStatus("signing");
  setSwapError(null);
  try {
    const spentUsd = parseFloat(amount) * (await paperTrade.getPrice(fromToken.mint));
    const received = Number(quote.outAmount) / 10 ** toToken.decimals;

    if (spentUsd > 0 && received > 0) {
      const entryPrice = spentUsd / received;
      await paperTrade.openPosition({
        mint: toToken.mint,
        symbol: toToken.symbol,
        name: toToken.name,
        icon: toToken.icon,
        decimals: toToken.decimals,
        entryPriceUsd: entryPrice,
        usdAmount: spentUsd,
      });
    }

    await new Promise((r) => setTimeout(r, 800));
    setSwapStatus("success");
    setTimeout(() => {
      onSuccess?.({ fromToken, toToken, amount, outAmount });
      handleClose();
    }, 1200);
  } catch (err) {
    setSwapStatus("error");
    setSwapError(err.message || "Swap failed");
  }
};
  const handleClose = () => {
    setAmount("");
    setQuote(null);
    setQuoteStatus("idle");
    setSwapStatus("idle");
    setSwapError(null);
    onClose();
  };

  const sameToken = fromToken?.mint === toToken?.mint;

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
              <h2 className="text-base font-bold text-white">Swap</h2>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                aria-label="Close"
              >
                <IoClose className="text-lg" />
              </button>
            </div>

            {swapStatus === "success" ? (
              <div className="p-10 text-center space-y-3">
                <IoCheckmarkCircle className="text-5xl text-[var(--success)] mx-auto" />
                <p className="text-sm text-white font-semibold">Swap submitted</p>
                <p className="text-xs text-[var(--text-dim)]">
                  {amount} {fromToken.symbol} → {outAmount.toFixed(4)} {toToken.symbol}
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {/* Min balance gate banner */}
                {belowMin && (
                  <div className="flex items-start gap-2 text-xs text-[var(--danger)] glass
                                  border border-[rgba(255,92,92,0.35)] p-3 rounded-xl">
                    <IoAlertCircle className="text-base shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Minimum balance required</p>
                      <p className="text-[var(--text-muted)] mt-0.5">
                        You need at least <span className="text-white font-mono">{minBalance} SOL</span> in your wallet to trade.
                        Current: <span className="text-white font-mono">{balanceSol.toFixed(4)} SOL</span>
                      </p>
                    </div>
                  </div>
                )}

                <div className="glass rounded-2xl p-3 space-y-2">
                  <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">From</p>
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
                      options={allTokens.filter((t) => t.mint !== toToken?.mint)}
                      disabled={swapStatus !== "idle"}
                    />
                  </div>
                </div>

                <div className="flex justify-center -my-1 relative z-[1]">
                  <button
                    type="button"
                    onClick={handleFlip}
                    disabled={swapStatus !== "idle"}
                    className="p-2 rounded-full bg-[var(--primary)] text-white
                               hover:brightness-110 transition-all shadow-[0_0_16px_rgba(87,54,255,0.4)]
                               disabled:opacity-50"
                    aria-label="Flip tokens"
                  >
                    <IoSwapVertical />
                  </button>
                </div>

                <div className="glass rounded-2xl p-3 space-y-2">
                  <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">To</p>
                  <div className="flex items-center gap-2">
                    <p className="flex-1 min-w-0 text-2xl font-mono text-white truncate">
                      {outAmount > 0 ? outAmount.toFixed(toToken.decimals > 6 ? 6 : 4) : "0.00"}
                    </p>
                    <TokenPicker
                      token={toToken}
                      onSelect={setToToken}
                      options={allTokens.filter((t) => t.mint !== fromToken?.mint)}
                      disabled={swapStatus !== "idle"}
                    />
                  </div>
                </div>

                {quoteStatus === "ready" && quote && (
                  <div className="glass rounded-xl p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[var(--text-muted)]">
                      <span>Rate</span>
                      <span className="font-mono text-white">
                        1 {fromToken.symbol} ≈ {(outAmount / parseFloat(amount) || 0).toFixed(6)} {toToken.symbol}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--text-muted)]">
                      <span>Min received</span>
                      <span className="font-mono text-white">
                        {minReceived.toFixed(4)} {toToken.symbol}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--text-muted)]">
                      <span>Price impact</span>
                      <span className={`font-mono ${priceImpact > 2 ? "text-[var(--danger)]" : "text-white"}`}>
                        {priceImpact.toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--text-muted)]">
                      <span>Slippage</span>
                      <span className="font-mono text-white">{(slippageBps / 100).toFixed(2)}%</span>
                    </div>
                  </div>
                )}

                {/* Always-visible min balance reminder */}
                {!belowMin && isConnected && (
                  <div className="text-[11px] text-[var(--text-dim)] text-center">
                    Minimum balance to trade: <span className="text-white font-mono">{minBalance} SOL</span>
                  </div>
                )}

                {quoteStatus === "quoting" && (
                  <div className="text-center text-xs text-[var(--text-dim)] py-2">
                    Fetching quote…
                  </div>
                )}
                {quoteStatus === "no-route" && (
                  <div className="glass rounded-xl p-3 text-center text-xs text-[var(--text-muted)]">
                    No route found for this pair
                  </div>
                )}
                {quoteStatus === "error" && (
                  <div className="flex items-center gap-2 text-xs text-[var(--danger)]">
                    <IoAlertCircle /> {quoteError}
                  </div>
                )}
                {sameToken && (
                  <div className="text-xs text-[var(--danger)] text-center">
                    Can't swap a token to itself
                  </div>
                )}
                {swapError && (
                  <div className="flex items-center gap-2 text-xs text-[var(--danger)]">
                    <IoAlertCircle /> {swapError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={
                    quoteStatus !== "ready" ||
                    sameToken ||
                    swapStatus !== "idle" ||
                    priceImpact > 15 ||
                    belowMin
                  }
                  className="w-full py-3 bg-[var(--primary)] hover:brightness-110 disabled:opacity-40
                             disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all
                             shadow-[0_0_20px_rgba(87,54,255,0.35)]"
                >
                  {swapStatus === "signing" && "Signing…"}
                  {swapStatus === "submitting" && "Submitting…"}
                  {belowMin && swapStatus === "idle" && `Need ${minBalance} SOL to trade`}
                  {(swapStatus === "idle" || swapStatus === "error") && !belowMin && (
                    priceImpact > 15 ? "Price impact too high" : "Confirm swap"
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}