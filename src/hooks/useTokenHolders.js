"use client";
import { useState, useEffect, useCallback, useRef } from "react";

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export function useTokenHolders(mint) {
  const [holders, setHolders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchHolders = useCallback(async () => {
    if (!mint || !WORKER_URL) { setHolders([]); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${WORKER_URL}/helius`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: "1",
          method: "getTokenLargestAccounts",
          params: [mint],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const holders = (data.result?.value ?? []).map((h) => ({
        address: h.address,
        amount: Number(h.amount) / 1e9, // will vary per token — see note below
        uiAmountString: h.uiAmountString,
      }));
      if (mountedRef.current) setHolders(holders);
    } catch (err) {
      if (mountedRef.current) setError(err.message || "Failed to fetch holders");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [mint]);

  useEffect(() => { fetchHolders(); }, [fetchHolders]);

  return { holders, loading, error, refresh: fetchHolders };
}