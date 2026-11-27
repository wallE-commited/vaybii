"use client";
import { useState, useEffect, useCallback, useRef } from "react";

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export function useTopTraders({ limit = 25 } = {}) {
  const [traders, setTraders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchTraders = useCallback(async () => {
    if (!WORKER_URL) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${WORKER_URL}/vybe/v4/wallets/top-traders?resolution=1d&limit=${limit}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data.data ?? [];
      // TEMP DEBUG — remove after diagnosing
console.log("RAW API response (first item):", arr[0]);
console.log("arr.length:", arr.length);
console.log("first item keys:", arr[0] ? Object.keys(arr[0]) : "no items");
      // Sort by total PnL (realized + unrealized) descending.
      // The API returns ascending by realizedPnlUsd, so we re-sort.
     const sorted = arr
  .filter((t) => t && t.accountAddress)   // drop malformed entries
  .sort((a, b) => {
    const aTotal = (a.metrics?.realizedPnlUsd ?? 0) + (a.metrics?.unrealizedPnlUsd ?? 0);
    const bTotal = (b.metrics?.realizedPnlUsd ?? 0) + (b.metrics?.unrealizedPnlUsd ?? 0);
    return bTotal - aTotal;
  });

      if (mountedRef.current) setTraders(sorted);
    } catch (err) {
      if (mountedRef.current) setError(err.message || "Failed to fetch top traders");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [limit]);

  useEffect(() => { fetchTraders(); }, [fetchTraders]);

  return { traders, loading, error, refresh: fetchTraders };
}