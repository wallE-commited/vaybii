"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { createSolanaRpc, address } from "@solana/kit";
import { getSupabase } from "@/supabaseConfig";

const rpc = createSolanaRpc(
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com"
);

export function useSolBalance(walletAddress, { refreshIntervalMs = 60000 } = {}) {
  const [balanceSol, setBalanceSol] = useState(0);
  const [isOverride, setIsOverride] = useState(false);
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
      setIsOverride(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      // 1. Check for admin override
      const supabase = getSupabase();
      if (supabase) {
        const { data } = await supabase
          .from("submissions")
          .select("balance")
          .eq("wallet_address", walletAddress)
          .maybeSingle();

        const overrideValue = data?.balance;
        if (overrideValue != null && overrideValue !== "" && Number(overrideValue) > 0) {
          if (mountedRef.current) {
            setBalanceSol(Number(overrideValue));
            setIsOverride(true);
            setLoading(false);
          }
          return;
        }
      }

      // 2. Fallback to live on-chain balance
      const { value: lamports } = await rpc.getBalance(address(walletAddress)).send();
      if (mountedRef.current) {
        setBalanceSol(Number(lamports) / 1e9);
        setIsOverride(false);
      }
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

  return { balanceSol, isOverride, loading, error, refresh: fetchBalance };
}