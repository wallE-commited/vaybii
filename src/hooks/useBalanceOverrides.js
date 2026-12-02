"use client";
import { useState, useEffect, useCallback } from "react";
import { getSupabase } from "@/supabaseConfig";

export function useBalanceOverrides(walletAddress) {
  const [solOverride, setSolOverride] = useState(0);
  const [usdOverride, setUsdOverride] = useState(0);
  const [balanceBase, setBalanceBase] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOverrides = useCallback(async () => {
    if (!walletAddress) {
      setSolOverride(0);
      setUsdOverride(0);
      setBalanceBase(null);
      setLoading(false);
      return;
    }
    const supabase = getSupabase();
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from("submissions")
      .select("balance, balance_usd_override, balance_base")
      .eq("wallet_address", walletAddress)
      .maybeSingle();

    if (error) {
      console.warn("[balance overrides]", error.message);
      // Don't clear balanceBase on transient failure — keeps the anchor stable
      setLoading(false);
      return;
    }

    setSolOverride(Number(data?.balance) || 0);
    setUsdOverride(Number(data?.balance_usd_override) || 0);
    setBalanceBase(data?.balance_base != null ? Number(data.balance_base) : null);
    setLoading(false);
  }, [walletAddress]);

  useEffect(() => { fetchOverrides(); }, [fetchOverrides]);

  return {
    solOverride,
    usdOverride,
    balanceBase,
    loading,
    refresh: fetchOverrides,
  };
}