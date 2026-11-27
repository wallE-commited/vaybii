"use client";
import { useState, useEffect, useCallback, useRef } from "react";

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export function useTrendingTokens({ interval = "24h", limit = 50 } = {}) {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchTrending = useCallback(async () => {
    if (!WORKER_URL) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${WORKER_URL}/jupiter/tokens/v2/toptrending/${interval}?limit=${limit}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (mountedRef.current) setTokens(Array.isArray(data) ? data : []);
    } catch (err) {
      if (mountedRef.current) setError(err.message || "Failed to fetch trending tokens");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [interval, limit]);

  useEffect(() => { fetchTrending(); }, [fetchTrending]);

  return { tokens, loading, error, refresh: fetchTrending };
}