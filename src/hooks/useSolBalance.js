"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { createSolanaRpc, address } from "@solana/kit";

const rpc = createSolanaRpc(
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com"
);

export function useSolBalance(walletAddress, { refreshIntervalMs = 60000 } = {}) {
  const [balanceSol, setBalanceSol] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const fetchBalance = useCallback(async () => {
    if (!walletAddress) {
      setBalanceSol(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { value: lamports } = await rpc.getBalance(address(walletAddress)).send();
      if (mountedRef.current) setBalanceSol(Number(lamports) / 1e9);
    } catch (err) {
      if (mountedRef.current) setError(err.message || "Failed to fetch balance");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [walletAddress]);

  useEffect(() => {
    fetchBalance();
    if (refreshIntervalMs > 0 && walletAddress) {
      intervalRef.current = setInterval(fetchBalance, refreshIntervalMs);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [fetchBalance, refreshIntervalMs, walletAddress]);

  return { balanceSol, loading, error, refresh: fetchBalance };
}