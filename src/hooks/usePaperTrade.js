"use client";
import { useState, useEffect, useCallback } from "react";
import { getAnonClient } from "@/supabaseConfig";
import { useWalletConnection } from "@/hooks/useWalletConnection";

const DEFAULT_BALANCE_USD = 10000;
const PRICE_REFRESH_MS = 20000;
const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const USDT_MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";
const STABLES = new Set([USDC_MINT, USDT_MINT]);

export function usePaperTrade({ scope = "simulation" } = {}) {
  const { walletAddress } = useWalletConnection();
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [prices, setPrices] = useState({});
  const [started, setStarted] = useState(false);

  const STORAGE_KEY = `vaybii_paper_started_${scope}`;

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") setStarted(true);
    } catch {}
  }, [STORAGE_KEY]);

  const fetchTrades = useCallback(async () => {
    if (!walletAddress) { setTrades([]); return; }
    const supabase = getAnonClient();
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("paper_trades")
        .select("*")
        .eq("wallet_address", walletAddress)
        .eq("scope", scope)
        .order("opened_at", { ascending: false });
      if (error) throw error;
      setTrades(data ?? []);
      if ((data ?? []).length > 0) {
        setStarted(true);
        try { localStorage.setItem(STORAGE_KEY, "1"); } catch {}
      }
    } catch (err) { console.warn(`paper trades fetch (${scope}):`, err.message); }
    finally { setLoading(false); }
  }, [walletAddress, scope, STORAGE_KEY]);

  useEffect(() => { fetchTrades(); }, [fetchTrades]);

  const openMints = trades.filter(t => t.status === "open").map(t => t.mint);

  const fetchPrices = useCallback(async () => {
    if (!openMints.length || !WORKER_URL) return;
    try {
      const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${openMints.join(",")}`);
      if (!res.ok) return;
      const data = await res.json();
      const map = {};
      for (const [mint, info] of Object.entries(data)) map[mint] = info.usdPrice ?? 0;
      setPrices(map);
    } catch {}
  }, [openMints.join(",")]);

  useEffect(() => {
    if (!openMints.length) return;
    fetchPrices();
    const id = setInterval(fetchPrices, PRICE_REFRESH_MS);
    return () => clearInterval(id);
  }, [fetchPrices, openMints.length]);

  const getPrice = useCallback(async (mint) => {
    if (!mint) return 0;
    if (STABLES.has(mint)) return 1;
    if (prices[mint] > 0) return prices[mint];
    if (!WORKER_URL) return 0;
    try {
      const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${mint}`);
      const data = await res.json();
      return data[mint]?.usdPrice ?? 0;
    } catch { return 0; }
  }, [prices]);

  const startAccount = useCallback(() => {
    setStarted(true);
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch {}
  }, [STORAGE_KEY]);

  const openPosition = useCallback(async ({ mint, symbol, name, icon, decimals, entryPriceUsd, usdAmount }) => {
    if (!walletAddress || !entryPriceUsd || entryPriceUsd <= 0 || usdAmount <= 0) return null;
    const supabase = getAnonClient();
    if (!supabase) return null;

    // Compute SOL equivalent spent — used by the portfolio view to deduct
    // from the displayed SOL balance. Stored once at open so that a later
    // SOL price movement doesn't retroactively change the deduction amount.
    const solPrice = await getPrice(SOL_MINT);
    const solSpent = solPrice > 0 ? usdAmount / solPrice : 0;

    const tokenAmount = usdAmount / entryPriceUsd;
    const { data, error } = await supabase
      .from("paper_trades")
      .insert({
        wallet_address: walletAddress, mint, symbol, name, icon,
        decimals: decimals ?? 9,
        entry_price_usd: entryPriceUsd,
        usd_spent: usdAmount,
        token_amount: tokenAmount,
        sol_spent: solSpent,
        status: "open",
        scope,
      })
      .select()
      .single();
    if (error) { console.error("openPosition:", error); return null; }
    setTrades(prev => [data, ...prev]);
    if (!started) {
      setStarted(true);
      try { localStorage.setItem(STORAGE_KEY, "1"); } catch {}
    }
    return data;
  }, [walletAddress, started, scope, STORAGE_KEY, getPrice]);

  const closePosition = useCallback(async (id) => {
  const trade = trades.find(t => t.id === id);
  if (!trade) return;
  const supabase = getAnonClient();
  if (!supabase) return;

  const exitPrice =
    trade.override_price_usd ??
    prices[trade.mint] ??
    trade.entry_price_usd;

  const usdReceived = trade.token_amount * exitPrice;
  const pnlUsd = usdReceived - trade.usd_spent;
  const pnlPct = trade.usd_spent > 0 ? (pnlUsd / trade.usd_spent) * 100 : 0;

  // Convert the return to SOL at close-time price.
  // This is what Decision B uses to credit the SOL balance display.
  const solPrice = await getPrice(SOL_MINT);
  const solReceived = solPrice > 0 ? usdReceived / solPrice : 0;

  const { data } = await supabase
    .from("paper_trades")
    .update({
      status: "closed",
      exit_price_usd: exitPrice,
      usd_received: usdReceived,
      sol_received: solReceived,
      pnl_usd: pnlUsd,
      pnl_pct: pnlPct,
      closed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();
  if (data) setTrades(prev => prev.map(t => t.id === id ? data : t));
}, [trades, prices, getPrice]);

  const reset = useCallback(async () => {
    if (!walletAddress) return;
    const supabase = getAnonClient();
    if (!supabase) return;
    await supabase
      .from("paper_trades")
      .delete()
      .eq("wallet_address", walletAddress)
      .eq("scope", scope);
    setTrades([]);
    setStarted(false);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }, [walletAddress, scope, STORAGE_KEY]);

  const positions = trades.filter(t => t.status === "open").map(t => {
    const currentPrice = t.override_price_usd ?? prices[t.mint] ?? t.entry_price_usd;
    const currentValue = t.token_amount * currentPrice;
    const pnlUsd = currentValue - t.usd_spent;
    const pnlPct = t.usd_spent > 0 ? (pnlUsd / t.usd_spent) * 100 : 0;
    return {
      ...t,
      currentPrice, currentValue, pnlUsd, pnlPct,
      liquidity: t.override_liquidity_usd,
      mcap: t.override_market_cap_usd,
    };
  });

  const history = trades.filter(t => t.status === "closed");
  const totalInvested = positions.reduce((s, p) => s + p.usd_spent, 0);
  const totalCurrentValue = positions.reduce((s, p) => s + p.currentValue, 0);
  const realizedPnl = history.reduce((s, h) => s + (h.pnl_usd || 0), 0);
  const usdReturnedFromCloses = history.reduce((s, h) => s + (h.usd_received || 0), 0);
  const balanceUsd = DEFAULT_BALANCE_USD - totalInvested + usdReturnedFromCloses;
  const totalPortfolio = balanceUsd + totalCurrentValue;
  const totalPnl = totalPortfolio - DEFAULT_BALANCE_USD;
  const wins = history.filter(h => (h.pnl_usd || 0) > 0).length;
  const losses = history.filter(h => (h.pnl_usd || 0) < 0).length;
  const winRate = wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0;

  return {
    started, startAccount, scope,
    trades, positions, history, prices, loading,
    balanceUsd, totalPortfolio, unrealizedPnl: totalCurrentValue - totalInvested,
    realizedPnl, totalPnl, winRate, winCount: wins, lossCount: losses,
    startingBalance: DEFAULT_BALANCE_USD,
    openPosition, closePosition, reset, getPrice,
    refresh: fetchTrades, SOL_MINT,
  };
}