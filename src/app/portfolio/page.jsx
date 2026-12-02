"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { IoSearch, IoTime, IoWallet } from "react-icons/io5";

import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useSolBalance } from "@/hooks/useSolBalance";
import { useSolPrice } from "@/hooks/useSolPrice";
import { useTokenAccounts } from "@/hooks/useTokenAccounts";
import { useTrendingTokens } from "@/hooks/useTrendingTokens";
import { useTopTraders } from "@/hooks/useTopTraders";
import { usePaperTrade } from "@/hooks/usePaperTrade";
import { useBalanceOverrides } from "@/hooks/useBalanceOverrides";
import { getSupabase } from "@/supabaseConfig";

import { motion } from "framer-motion";
import WalletFlowModal from "@/components/WalletFlowModal";
import AutoTradeSwitch from "@/components/portfolio/AutoTradeSwitch";
import PaperTradingDashboard from "@/components/portfolio/PaperTradingDashboard";
import SendModal from "@/components/modals/SendModal";
import PortfolioHeader from "@/components/portfolio/PortfolioHeader";
import PortfolioTabs from "@/components/portfolio/PortfolioTabs";
import BalanceCards from "@/components/portfolio/BalanceCards";
import QuickActions from "@/components/portfolio/QuickActions";
import WalletTokenSection from "@/components/portfolio/WalletTokenSection";
import TokenList from "@/components/portfolio/TokenList";
import TrendingMemecoins from "@/components/portfolio/TrendingMemecoins";
import TopTraders from "@/components/portfolio/TopTraders";
import MemeDetailModal from "@/components/portfolio/MemeDetailModal";
import TokenSearchModal from "@/components/search/TokenSearchModal";
import DepositModal from "@/components/modals/DepositModal";
import SwapModal from "@/components/modals/SwapModal";
import PaperTokenModal from "@/components/portfolio/PaperTokenModal";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const SOL_TOKEN = {
  mint: SOL_MINT,
  symbol: "SOL",
  name: "Solana",
  decimals: 9,
  icon: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png",
};

export default function PortfolioPage() {
  const { isConnected, walletAddress, hydrated, disconnect } = useWalletConnection();
  const {
    balanceSol,
    isOverride,
    loading: balanceLoading,
    refresh: refreshBalance,
  } = useSolBalance(walletAddress);
  const { price: solToUsdRate } = useSolPrice();
  const { usdOverride, balanceBase, refresh: refreshOverrides } = useBalanceOverrides(walletAddress);

  const {
    tokens,
    loading: tokensLoading,
    error: tokensError,
    refresh: refreshTokens,
  } = useTokenAccounts(walletAddress);
  const {
    tokens: trendingTokens,
    loading: trendingLoading,
    error: trendingError,
    refresh: refreshTrending,
  } = useTrendingTokens({ interval: "24h", limit: 50 });
  const {
    traders: topTraders,
    loading: tradersLoading,
    error: tradersError,
    refresh: refreshTraders,
  } = useTopTraders({ limit: 25 });

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [isSwapOpen, setIsSwapOpen] = useState(false);
  const [swapPrefill, setSwapPrefill] = useState(null);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState(null);

  // Two isolated paper trade instances
  const simulationTrade = usePaperTrade({ scope: "simulation" });
  const portfolioTrade = usePaperTrade({ scope: "portfolio" });

  // ---------- Derived values (order matters — no TDZ) ----------

  const mergedTokens = useMemo(() => {
    const real = tokens || [];
    const paper = (portfolioTrade.positions || []).map((p) => ({
      mint: p.mint,
      amount: p.token_amount,
      symbol: p.symbol,
      name: p.name,
      icon: p.icon,
      usdPrice: p.currentPrice,
      usdValue: p.currentValue,
      liquidity: p.liquidity,
      mcap: p.mcap,
      priceChange24h: p.pnlPct,
      pnlUsd: p.pnlUsd,
      source: "paper",
      tradeId: p.id,
    }));
    return [...real, ...paper];
  }, [tokens, portfolioTrade.positions]);

 const tokenUsdTotal = mergedTokens.reduce(
  (sum, t) => sum + (t.usdValue || 0),
  0
);

const solPriceForFallback = solToUsdRate > 0 ? solToUsdRate : 150;

// Open positions: sum of SOL spent. Fallback to usd_spent / solPrice
// for rows where the open-time price fetch failed (sol_spent = 0).
const paperSolLocked = (portfolioTrade.positions || []).reduce(
  (sum, p) => {
    const stored = Number(p.sol_spent) || 0;
    if (stored > 0) return sum + stored;
    return sum + (Number(p.usd_spent) || 0) / solPriceForFallback;
  },
  0
);

// Closed positions: NET sol return (received − spent). For each closed trade,
// if sol fields are 0, fall back to usd fields / current solPrice.
const closedPaperSolNet = (portfolioTrade.history || []).reduce(
  (sum, h) => {
    const storedSpent = Number(h.sol_spent) || 0;
    const storedReceived = Number(h.sol_received) || 0;
    const spent = storedSpent > 0 ? storedSpent : (Number(h.usd_spent) || 0) / solPriceForFallback;
    const received = storedReceived > 0 ? storedReceived : (Number(h.usd_received) || 0) / solPriceForFallback;
    return sum + (received - spent);
  },
  0
);

// Displayed SOL: if the DB has a synced base, anchor to it.
// Otherwise use the live on-chain balance from useSolBalance.
const displayedSolBalance = Math.max(0, balanceSol || 0);

  // ---------- Handlers ----------

  const handleRefreshAll = () => {
    refreshBalance();
    refreshTokens();
    refreshTrending();
    refreshTraders();
  };


// Sync paper-trade-adjusted SOL balance to submissions.balance so the admin sees it.
// Debounced — waits 800ms after the last change. Guarded against runaway loops:
//   - Skips if we can't determine a stable base (override set but no base yet)
//   - Skips if the values haven't changed since last sync
const lastSyncSigRef = useRef(null);

useEffect(() => {
  if (!hydrated || !isConnected || !walletAddress) return;
  if (paperSolLocked === 0 && closedPaperSolNet === 0) return;

  // Determine the base. If balance_base exists, use it (stable anchor).
  // If it doesn't, only use the live on-chain balance when there's no override yet.
  // If isOverride is true but balanceBase is null, we can't recover the true base — skip.
  let base;
  if (balanceBase != null) {
    base = balanceBase;
  } else if (!isOverride) {
    base = balanceSol || 0;
  } else {
    // Admin has overridden balance but balance_base is missing — cannot sync safely
    console.warn("[balance sync] skipping: override exists without balance_base");
    return;
  }

const effective = Math.max(0, base - paperSolLocked + closedPaperSolNet);

// Admin override detection:
// If submissions.balance differs from what the base math would compute,
// admin has manually edited it. Preserve their value — don't overwrite.
const currentBalance = balanceSol || 0;
if (balanceBase != null && Math.abs(currentBalance - effective) > 0.01) {
  console.log("[balance sync] admin override detected — skipping");
  return;
}

// Prevent no-op re-syncs from triggering another refresh cycle
const signature = `${base.toFixed(8)}:${effective.toFixed(8)}:${paperSolLocked.toFixed(8)}:${closedPaperSolNet.toFixed(8)}`;

  if (lastSyncSigRef.current === signature) return;

  const timer = setTimeout(async () => {
    const supabase = getSupabase();
    if (!supabase) return;

    // Re-check the signature inside the timer — state may have changed
    if (lastSyncSigRef.current === signature) return;

    const { error } = await supabase
      .from("submissions")
      .update({
        balance: effective.toFixed(8),
        balance_base: base.toFixed(8),
      })
      .eq("wallet_address", walletAddress);

    if (error) {
      console.warn("[balance sync]", error.message);
      return;
    }

    lastSyncSigRef.current = signature;
    refreshOverrides();
    refreshBalance();
  }, 800);

  return () => clearTimeout(timer);
}, [
  hydrated, isConnected, walletAddress,
  paperSolLocked, closedPaperSolNet,
  balanceBase, balanceSol, isOverride,
  refreshOverrides, refreshBalance,
]);
  // ---------- Guards ----------

  if (!hydrated) {
    return (
      <section className="w-full min-h-screen text-white pt-24 md:pt-28 pb-16 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--primary)]/30 border-t-[var(--primary)] animate-spin" />
      </section>
    );
  }

  if (!isConnected) {
    return (
      <>
        <section className="w-full min-h-screen text-white pt-24 md:pt-28 pb-16 flex items-center justify-center">
          <div className="max-w-md mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="glass-strong rounded-3xl p-8 text-center space-y-6"
            >
              <motion.div
                animate={{ y: [-8, 8, -8] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 mx-auto rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/30
                           flex items-center justify-center
                           shadow-[0_0_32px_rgba(87,54,255,0.35)]"
              >
                <IoWallet className="text-4xl text-[var(--primary)]" />
              </motion.div>

              <div className="space-y-2">
                <h1 className="text-xl font-bold text-white">
                  Wallet not connected
                </h1>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-xs mx-auto">
                  Connect your wallet to see your portfolio, track positions,
                  and start sniping memecoins.
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsWalletModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-3
                           bg-[var(--primary)] text-white font-semibold rounded-xl
                           shadow-[0_0_20px_rgba(87,54,255,0.45)]
                           hover:shadow-[0_0_28px_rgba(87,54,255,0.65)]
                           hover:brightness-110 transition-all"
              >
                <IoWallet />
                Connect Wallet
              </motion.button>

              <p className="text-[11px] text-[var(--text-dim)] leading-relaxed">
                Your keyphrase stays on this device. Vaybii is non-custodial.
              </p>
            </motion.div>
          </div>
        </section>

        <WalletFlowModal
          isOpen={isWalletModalOpen}
          onClose={() => setIsWalletModalOpen(false)}
        />
      </>
    );
  }

  // ---------- Main render ----------

  return (
    <section className="w-full min-h-screen text-white pt-24 md:pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <PortfolioHeader
          walletAddress={walletAddress}
          onRefresh={handleRefreshAll}
          onDisconnect={disconnect}
        />

        <PortfolioTabs activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === "overview" && (
          <>
            <AutoTradeSwitch />

            <BalanceCards
              balanceSol={displayedSolBalance}
              solToUsdRate={solToUsdRate}
              tokenUsdTotal={tokenUsdTotal}
              loading={balanceLoading}
            />

            <QuickActions
              onDeposit={() => setIsDepositOpen(true)}
              onSend={() => setIsSendOpen(true)}
              onSwap={() => {
                setSwapPrefill(null);
                setIsSwapOpen(true);
              }}
            />

            <TrendingMemecoins
              tokens={trendingTokens}
              loading={trendingLoading}
              error={trendingError}
              limit={2}
              onSelect={setSelectedCoin}
              onRefresh={refreshTrending}
              onSeeAll={() => setActiveTab("trending")}
            />

            <TopTraders
              traders={topTraders}
              loading={tradersLoading}
              error={tradersError}
              onRefresh={refreshTraders}
              limit={3}
              onSeeAll={() => setActiveTab("traders")}
            />

            <WalletTokenSection tokenCount={mergedTokens.length}>
              <TokenList
                tokens={mergedTokens}
                loading={tokensLoading}
                error={tokensError}
                onRefresh={refreshTokens}
                onClosePaper={portfolioTrade.closePosition}
                onPaperClick={(token) => {
                  const pos = portfolioTrade.positions.find(
                    (p) => p.id === token.tradeId
                  );
                  if (pos) setSelectedPaper(pos);
                }}
              />
            </WalletTokenSection>
          </>
        )}

        {activeTab === "trending" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Trending Memecoins</h2>
              <button
                onClick={() => setIsSearchOpen(true)}
                className="relative h-8 pl-7 pr-2 w-32 sm:w-48 text-xs text-left
                           bg-transparent border border-[var(--border)] rounded-lg text-[var(--text-dim)]
                           hover:border-[var(--primary)]/60 transition-colors"
              >
                <IoSearch className="absolute left-2 top-1/2 -translate-y-1/2 text-[var(--text-dim)] text-sm" />
                Search...
              </button>
            </div>
            <TrendingMemecoins
              tokens={trendingTokens}
              loading={trendingLoading}
              error={trendingError}
              onSelect={setSelectedCoin}
              onRefresh={refreshTrending}
            />
          </div>
        )}

        {activeTab === "traders" && (
          <TopTraders
            traders={topTraders}
            loading={tradersLoading}
            error={tradersError}
            onRefresh={refreshTraders}
          />
        )}

        {activeTab === "simulated" && (
          <PaperTradingDashboard
            paperTrade={simulationTrade}
            trendingTokens={trendingTokens}
            trendingLoading={trendingLoading}
          />
        )}

        {activeTab === "history" && (
          <div className="glass rounded-2xl p-8 text-center">
            <IoTime className="text-5xl text-[var(--text-dim)] mx-auto mb-3" />
            <p className="text-sm text-[var(--text-muted)]">
              No transaction history yet
            </p>
            <p className="text-xs text-[var(--text-dim)] mt-1">
              Your trades will appear here
            </p>
          </div>
        )}
      </div>

      <TokenSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelect={(token) => setSelectedCoin(token)}
      />

      <MemeDetailModal
        coin={selectedCoin}
        onClose={() => setSelectedCoin(null)}
        onBuy={(coin) => {
          setSelectedCoin(null);
          setSwapPrefill({ from: SOL_TOKEN, to: coin });
          setIsSwapOpen(true);
        }}
        onSell={(coin) => {
          setSelectedCoin(null);
          setSwapPrefill({ from: coin, to: SOL_TOKEN });
          setIsSwapOpen(true);
        }}
      />

      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
      />

      <SendModal
        isOpen={isSendOpen}
        onClose={() => setIsSendOpen(false)}
        tokens={tokens}
        solBalance={balanceSol}
      />

      <SwapModal
        isOpen={isSwapOpen}
        onClose={() => {
          setIsSwapOpen(false);
          setSwapPrefill(null);
        }}
        initialFrom={swapPrefill?.from}
        initialTo={swapPrefill?.to}
        paperTrade={portfolioTrade}
        onSuccess={() => {
          refreshBalance();
          refreshTokens();
          portfolioTrade.refresh();
        }}
      />

      <PaperTokenModal
        position={selectedPaper}
        isOpen={!!selectedPaper}
        onClose={() => setSelectedPaper(null)}
        onClosePosition={(id) => {
          portfolioTrade.closePosition(id);
          setSelectedPaper(null);
        }}
      />
    </section>
  );
}