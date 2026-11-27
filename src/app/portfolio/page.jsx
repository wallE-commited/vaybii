"use client";

import { useState } from "react";
import { IoSearch, IoTime } from "react-icons/io5";

import { CHAT_MESSAGES } from "@/data/portfolioMocks";

import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useSolBalance } from "@/hooks/useSolBalance";
import { useSolPrice } from "@/hooks/useSolPrice";
import { useTokenAccounts } from "@/hooks/useTokenAccounts";
import { useTrendingTokens } from "@/hooks/useTrendingTokens";
import { useTopTraders } from "@/hooks/useTopTraders";
import { usePaperTrade } from "@/hooks/usePaperTrade";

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
    loading: balanceLoading,
    refresh: refreshBalance,
  } = useSolBalance(walletAddress);
  const { price: solToUsdRate } = useSolPrice();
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
  const paperTrade = usePaperTrade();
  const tokenUsdTotal = tokens.reduce((sum, t) => sum + (t.usdValue || 0), 0);

  const handleRefreshAll = () => {
    refreshBalance();
    refreshTokens();
    refreshTrending();
    refreshTraders();
  };

  if (!hydrated) {
    return (
      <section className="w-full min-h-screen text-white pt-24 md:pt-28 pb-16 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--primary)]/30 border-t-[var(--primary)] animate-spin" />
      </section>
    );
  }

  if (!isConnected) {
    return (
      <section className="w-full min-h-screen text-white pt-24 md:pt-28 pb-16">
        <div className="max-w-md mx-auto px-4">
          <div className="glass-strong rounded-3xl p-8 text-center space-y-4">
            <h1 className="text-xl font-bold text-white">Wallet not connected</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Connect a wallet to view your portfolio, balances, and positions.
            </p>
          </div>
        </div>
      </section>
    );
  }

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
            {/* Auto Trade at the top of overview */}
            <AutoTradeSwitch />

            <BalanceCards
              balanceSol={balanceSol}
              solToUsdRate={solToUsdRate}
              loading={balanceLoading}
              tokenUsdTotal={tokenUsdTotal}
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

            <WalletTokenSection tokenCount={tokens.length}>
              <TokenList
                tokens={tokens}
                loading={tokensLoading}
                error={tokensError}
                onRefresh={refreshTokens}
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
    paperTrade={paperTrade}
    trendingTokens={trendingTokens}
    trendingLoading={trendingLoading}
  />
)}

        {activeTab === "history" && (
          <div className="glass rounded-2xl p-8 text-center">
            <IoTime className="text-5xl text-[var(--text-dim)] mx-auto mb-3" />
            <p className="text-sm text-[var(--text-muted)]">No transaction history yet</p>
            <p className="text-xs text-[var(--text-dim)] mt-1">
              Your trades will appear here
            </p>
          </div>
        )}
      </div>

      {/* ---------- Modals ---------- */}
      <TokenSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelect={(token) => setSelectedCoin(token)}
      />

      <MemeDetailModal
        coin={selectedCoin}
        chatMessages={CHAT_MESSAGES}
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
        onSuccess={() => {
          refreshBalance();
          refreshTokens();
        }}
      />
    </section>
  );
}