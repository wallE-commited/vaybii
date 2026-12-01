"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useSolBalance } from "@/hooks/useSolBalance";
import { useSettings } from "@/context/SettingsContext";
import WalletFlowModal from "@/components/WalletFlowModal";
import TokenSearchModal from "@/components/search/TokenSearchModal";

const WalletIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);

const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const tap = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } };

const shorten = (addr) => (addr ? `${addr.slice(0, 4)}...${addr.slice(-4)}` : "");

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [walletError, setWalletError] = useState("");
  const walletErrorTimeoutRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { isConnected, walletAddress, disconnect } = useWalletConnection();
  const { balanceSol, loading: balanceLoading } = useSolBalance(walletAddress);
  const { minBalance } = useSettings();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (walletErrorTimeoutRef.current) clearTimeout(walletErrorTimeoutRef.current);
    };
  }, []);

  const showWalletError = (msg) => {
    setWalletError(msg);
    if (walletErrorTimeoutRef.current) clearTimeout(walletErrorTimeoutRef.current);
    walletErrorTimeoutRef.current = setTimeout(() => setWalletError(""), 3500);
  };

 const handleSearchClick = () => {
  if (!isConnected) return;
  if (!balanceLoading && balanceSol < minBalance) return;
  setIsSearchOpen(true);
};

// error fires only when the user starts typing
const handleSearchChange = (e) => {
  const v = e.target.value;
  setSearchQuery(v);
  if (v.length === 0) return;
  if (!isConnected) {
    showWalletError("Connect wallet to use this feature");
    return;
  }
  if (!balanceLoading && balanceSol < minBalance) {
    showWalletError(`You need at least ${minBalance} SOL in your wallet to search`);
  }
};

const handleSearchKeyDown = (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  if (!isConnected) {
    showWalletError("Connect wallet to use this feature");
    return;
  }
  if (!balanceLoading && balanceSol < minBalance) {
    showWalletError(`You need at least ${minBalance} SOL in your wallet to search`);
    return;
  }
  setIsSearchOpen(true);
};

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "glass py-3 border-b border-[var(--border)]" : "bg-transparent py-4 md:py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Logo */}
          <div className="navRight">
            <Link href="/" className="nav-head text-2xl font-bold tracking-tight hover:opacity-90 transition-opacity shrink-0">
              Vaybii
            </Link>
            <div className="solCon">
              <div className="left"></div>
              <p>Solana</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <motion.div
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <div className="searchBar">
                <div className="searchLeft" aria-hidden="true"></div>
               <input
  className="searchBox cursor-pointer"
  type="text"
  placeholder="Search tokens..."
  aria-label="Search tokens"
  value={searchQuery}
  onChange={handleSearchChange}
  onKeyDown={handleSearchKeyDown}
  onClick={handleSearchClick}
/>
                <div className="searchIcon" aria-hidden="true">
                  <span className="cmd" />
                  <span>K</span>
                </div>
              </div>
            </motion.div>

            <div className="absolute top-full left-0 right-0 mt-2 flex justify-center pointer-events-none z-[60]">
              <AnimatePresence>
                {walletError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.95 }}
                    transition={{ duration: 0.18 }}
                    className="glass-strong rounded-lg px-3 py-2 text-xs text-[var(--danger)] whitespace-nowrap
                               border border-[rgba(255,92,92,0.35)] shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                  >
                    {walletError}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center shrink-0">
            {!isConnected ? (
              <motion.button
                {...tap}
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl
                           shadow-[0_0_16px_rgba(87,54,255,0.45),inset_0_1px_0_rgba(255,255,255,0.15)]
                           hover:shadow-[0_0_24px_rgba(87,54,255,0.65),inset_0_1px_0_rgba(255,255,255,0.2)]
                           transition-all"
              >
                <WalletIcon />
                Connect &amp; Snipe
              </motion.button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2"
              >
                <motion.button
                  {...tap}
                  onClick={() => router.push("/portfolio")}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-black bg-[var(--success)] rounded-xl
                             hover:brightness-110 hover:shadow-[0_0_16px_rgba(61,220,151,0.5)] transition-all"
                >
                  <WalletIcon />
                  {shorten(walletAddress)}
                </motion.button>
                <motion.button
                  {...tap}
                  onClick={disconnect}
                  className="p-2 rounded-xl border border-[rgba(255,92,92,0.3)] bg-[rgba(255,92,92,0.1)] text-[var(--danger)]
                             hover:bg-[rgba(255,92,92,0.2)] transition-colors"
                  title="Disconnect"
                  aria-label="Disconnect"
                >
                  <CloseIcon />
                </motion.button>
              </motion.div>
            )}
          </div>

          {/* Mobile hamburger */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white p-2 rounded-lg focus:outline-none shrink-0"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </motion.button>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-[var(--border)] px-4 pt-4 pb-6 mt-3 space-y-4
                         bg-[rgba(22,23,25,0.96)] backdrop-blur-2xl
                         shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
            >
              <div className="solCon" style={{ display: "inline-flex" }}>
                <div className="left"></div>
                <p>Solana</p>
              </div>

              <nav className="flex flex-col space-y-1">
                {[
                  { href: "#ticker", label: "New Pairs" },
                  { href: "/portfolio", label: "Portfolio" },
                  { href: "#how-it-works", label: "How it works" },
                  { href: "#faq", label: "FAQ" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[var(--text-muted)] hover:text-white hover:bg-white/5 px-2 py-2 rounded-lg transition-colors text-base"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="pt-4 border-t border-[var(--border)] flex flex-col gap-3">
                {!isConnected ? (
                  <motion.button
                    {...tap}
                    onClick={() => { setIsModalOpen(true); setMobileMenuOpen(false); }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-xl
                               shadow-[0_0_16px_rgba(87,54,255,0.4)] hover:brightness-110 transition-all"
                  >
                    <WalletIcon />
                    Connect &amp; Snipe
                  </motion.button>
                ) : (
                  <div className="flex items-center gap-2">
                    <motion.button
                      {...tap}
                      onClick={() => { router.push("/portfolio"); setMobileMenuOpen(false); }}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-black bg-[var(--success)] rounded-xl
                                 hover:brightness-110 transition-all"
                    >
                      <WalletIcon />
                      {shorten(walletAddress)}
                    </motion.button>
                    <motion.button
                      {...tap}
                      onClick={() => { disconnect(); setMobileMenuOpen(false); }}
                      className="p-2.5 rounded-xl border border-[rgba(255,92,92,0.3)] bg-[rgba(255,92,92,0.1)] text-[var(--danger)]
                                 hover:bg-[rgba(255,92,92,0.2)] transition-colors"
                      aria-label="Disconnect"
                    >
                      <CloseIcon />
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <WalletFlowModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <TokenSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelect={(token) => {
          router.push(`/portfolio?mint=${token.id}`);
        }}
        requireWallet
        walletConnected={isConnected}
      />
    </>
  );
}