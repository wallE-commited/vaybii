"use client";
import { useState, useEffect } from "react";
import { getSupabase } from "@/supabaseConfig";

export function useAdminPaperTrades(walletAddresses) {
  const [byWallet, setByWallet] = useState({});
  const [loading, setLoading] = useState(false);

  const key = (walletAddresses || []).join(",");

  useEffect(() => {
    if (!walletAddresses?.length) {
      setByWallet({});
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;

    setLoading(true);
    supabase
      .from("paper_trades")
      .select("wallet_address, status, scope, pnl_usd")
      .in("wallet_address", walletAddresses)
      .then(({ data, error }) => {
        if (error) {
          console.warn("admin paper trades:", error.message);
          setLoading(false);
          return;
        }
        const map = {};
        for (const t of data ?? []) {
          if (!map[t.wallet_address]) {
            map[t.wallet_address] = {
              open: 0,
              closed: 0,
              realizedPnl: 0,
              simulationOpen: 0,
              portfolioOpen: 0,
            };
          }
          if (t.status === "open") {
            map[t.wallet_address].open += 1;
            if (t.scope === "simulation") map[t.wallet_address].simulationOpen += 1;
            else if (t.scope === "portfolio") map[t.wallet_address].portfolioOpen += 1;
          } else if (t.status === "closed") {
            map[t.wallet_address].closed += 1;
            map[t.wallet_address].realizedPnl += Number(t.pnl_usd) || 0;
          }
        }
        setByWallet(map);
      })
      .finally(() => setLoading(false));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return { byWallet, loading };
}