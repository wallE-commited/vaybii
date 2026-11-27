"use client";
import { useState, useEffect, useCallback, useRef } from "react";

const STORAGE_KEY = "vaybii_paper_trade_v2"; // bumped from v1 to drop legacy state
const DEFAULT_BALANCE_USD = 10000;
const PRICE_REFRESH_MS = 20000;
const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const USDT_MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";
const STABLES = new Set([USDC_MINT, USDT_MINT]);

const defaultState = {
  started: false,
  balanceUsd: 0,
  positions: [],
  history: [],
};

export function usePaperTrade() {
  const [state, setState] = useState(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [prices, setPrices] = useState({});
  const [pricingLoading, setPricingLoading] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState({ ...defaultState, ...parsed });
      }
    } catch {}
    setHydrated(true);
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state, hydrated]);

  const fetchPrices = useCallback(async () => {
    if (!WORKER_URL) return;
    const mints = state.positions.map((p) => p.mint).filter(Boolean);
    if (mints.length === 0) return;
    setPricingLoading(true);
    try {
      const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${mints.join(",")}`);
      if (!res.ok) return;
      const data = await res.json();
      const map = {};
      for (const [mint, info] of Object.entries(data)) {
        map[mint] = info.usdPrice ?? 0;
      }
      if (mountedRef.current) setPrices((prev) => ({ ...prev, ...map }));
    } catch {} finally {
      if (mountedRef.current) setPricingLoading(false);
    }
  }, [state.positions]);

  // Refresh prices whenever there are open positions
  useEffect(() => {
    if (!hydrated || state.positions.length === 0) return;
    fetchPrices();
    const timer = setInterval(fetchPrices, PRICE_REFRESH_MS);
    return () => clearInterval(timer);
  }, [hydrated, state.positions.length, fetchPrices]);

  const getPrice = useCallback(async (mint) => {
    if (!mint) return 0;
    if (STABLES.has(mint)) return 1;
    if (prices[mint] !== undefined && prices[mint] > 0) return prices[mint];
    if (!WORKER_URL) return 0;
    try {
      const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${mint}`);
      if (!res.ok) return 0;
      const data = await res.json();
      const price = data[mint]?.usdPrice ?? 0;
      if (price > 0 && mountedRef.current) {
        setPrices((p) => ({ ...p, [mint]: price }));
      }
      return price;
    } catch {
      return 0;
    }
  }, [prices]);

  const startAccount = useCallback(() => {
    setState((s) => {
      if (s.started) return s;
      return { ...s, started: true, balanceUsd: DEFAULT_BALANCE_USD };
    });
  }, []);

  const openPosition = useCallback(({ mint, symbol, name, icon, decimals, entryPriceUsd, usdAmount }) => {
    if (!entryPriceUsd || entryPriceUsd <= 0 || usdAmount <= 0) return false;
    let success = false;
    setState((s) => {
      if (!s.started || usdAmount > s.balanceUsd) return s;
      success = true;
      const amount = usdAmount / entryPriceUsd;
      const pos = {
        id: `${mint}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        mint, symbol, name, icon, decimals,
        entryPriceUsd,
        usdSpent: usdAmount,
        amount,
        openedAt: Date.now(),
      };
      return {
        ...s,
        balanceUsd: s.balanceUsd - usdAmount,
        positions: [pos, ...s.positions],
      };
    });
    return success;
  }, []);

  const closePosition = useCallback((id) => {
    setState((s) => {
      const pos = s.positions.find((p) => p.id === id);
      if (!pos) return s;
      const exitPriceUsd = prices[pos.mint] ?? pos.entryPriceUsd;
      const usdReceived = pos.amount * exitPriceUsd;
      const pnlUsd = usdReceived - pos.usdSpent;
      const closed = {
        ...pos,
        exitPriceUsd,
        usdReceived,
        pnlUsd,
        pnlPct: pos.usdSpent > 0 ? (pnlUsd / pos.usdSpent) * 100 : 0,
        closedAt: Date.now(),
      };
      return {
        ...s,
        balanceUsd: s.balanceUsd + usdReceived,
        positions: s.positions.filter((p) => p.id !== id),
        history: [closed, ...s.history],
      };
    });
  }, [prices]);

  const reset = useCallback(() => {
    setState({
      started: false,
      balanceUsd: 0,
      positions: [],
      history: [],
    });
    setPrices({});
  }, []);

  const positionsWithPnl = state.positions.map((p) => {
    const currentPrice = prices[p.mint] ?? p.entryPriceUsd;
    const currentValue = p.amount * currentPrice;
    const pnlUsd = currentValue - p.usdSpent;
    const pnlPct = p.usdSpent > 0 ? (pnlUsd / p.usdSpent) * 100 : 0;
    return { ...p, currentPrice, currentValue, pnlUsd, pnlPct };
  });

  const totalInvested = positionsWithPnl.reduce((s, p) => s + p.usdSpent, 0);
  const totalCurrentValue = positionsWithPnl.reduce((s, p) => s + p.currentValue, 0);
  const unrealizedPnl = totalCurrentValue - totalInvested;
  const realizedPnl = state.history.reduce((s, h) => s + h.pnlUsd, 0);
  const totalPortfolio = state.started ? state.balanceUsd + totalCurrentValue : 0;
  const totalPnl = state.started ? totalPortfolio - DEFAULT_BALANCE_USD : 0;

  const wins = state.history.filter((h) => h.pnlUsd > 0).length;
  const losses = state.history.filter((h) => h.pnlUsd < 0).length;
  const winRate = wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0;

  return {
    hydrated,
    started: state.started,
    balanceUsd: state.balanceUsd,
    positions: positionsWithPnl,
    history: state.history,
    prices,
    pricingLoading,
    startAccount,
    openPosition,
    closePosition,
    reset,
    getPrice,
    totalPortfolio,
    unrealizedPnl,
    realizedPnl,
    totalPnl,
    winRate,
    winCount: wins,
    lossCount: losses,
    startingBalance: DEFAULT_BALANCE_USD,
    SOL_MINT,
  };
}