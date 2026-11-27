"use client";
import { useState, useEffect, useRef } from "react";

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export function useTokenSearch({ query, delay = 2000, minLength = 2, limit = 20 } = {}) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!query || query.trim().length < minLength) {
      setResults([]);
      setError(null);
      setLoading(false);
      setPending(false);
      return;
    }

    setPending(true);
    setError(null);
    const thisId = ++requestIdRef.current;

    const timer = setTimeout(async () => {
      if (thisId !== requestIdRef.current) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      try {
        const res = await fetch(
          `${WORKER_URL}/jupiter/tokens/v2/search?query=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal }
        );

        // Rate limit — treat as empty results, not an error.
        // Jupiter returns 429 when you exceed its search budget; the user
        // doesn't need to see a red banner for it, they just retry.
        if (res.status === 429) {
          if (mountedRef.current && thisId === requestIdRef.current) {
            setResults([]);
          }
          return;
        }

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const arr = Array.isArray(data) ? data : [];
        if (mountedRef.current && thisId === requestIdRef.current) {
          setResults(arr.slice(0, limit));
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        if (mountedRef.current && thisId === requestIdRef.current) {
          setError(err.message || "Search failed");
        }
      } finally {
        if (mountedRef.current && thisId === requestIdRef.current) {
          setLoading(false);
          setPending(false);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [query, delay, minLength, limit]);

  return { results, loading, pending, error };
}