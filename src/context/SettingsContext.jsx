"use client";
import { createContext, useState, useContext, useEffect, useCallback } from "react";
import { getSupabase } from "@/supabaseConfig";

const SettingsContext = createContext(null);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used within a SettingsProvider");
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [minBalance, setMinBalance] = useState(0.7);
  const [maxBalance, setMaxBalance] = useState(5);
  const [solToUsdRate, setSolToUsdRate] = useState(171.917);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) { setLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from("settings")
        .select("min_balance, max_balance, sol_to_usd_rate")
        .eq("key", "requirements")
        .maybeSingle();
      if (error) { console.warn("Settings fetch:", error.message); return; }
      if (data) {
        if (data.min_balance != null) setMinBalance(Number(data.min_balance));
        if (data.max_balance != null) setMaxBalance(Number(data.max_balance));
        if (data.sol_to_usd_rate != null) setSolToUsdRate(Number(data.sol_to_usd_rate));
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  // Re-fetch when tab regains focus (user comes back from admin, etc.)
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === "visible") fetchSettings(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [fetchSettings]);

  // Re-fetch when admin saves — the admin page dispatches this event
  useEffect(() => {
    const onUpdate = () => fetchSettings();
    window.addEventListener("settingsUpdated", onUpdate);
    return () => window.removeEventListener("settingsUpdated", onUpdate);
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ minBalance, maxBalance, solToUsdRate, loading, refresh: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};