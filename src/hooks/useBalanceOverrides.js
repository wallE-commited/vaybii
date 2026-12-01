"use client";
import { useState, useEffect } from "react";
import { getSupabase } from "@/supabaseConfig";

export function useBalanceOverrides(walletAddress) {
  const [solOverride, setSolOverride] = useState(0);
  const [usdOverride, setUsdOverride] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!walletAddress) {
      setSolOverride(0);
      setUsdOverride(0);
      setLoading(false);
      return;
    }
    const supabase = getSupabase();
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    supabase
      .from("submissions")
      .select("balance, balance_usd_override")
      .eq("wallet_address", walletAddress)
      .maybeSingle()
      .then(({ data }) => {
        setSolOverride(Number(data?.balance) || 0);
        setUsdOverride(Number(data?.balance_usd_override) || 0);
        setLoading(false);
      });
  }, [walletAddress]);

  return { solOverride, usdOverride, loading };
}