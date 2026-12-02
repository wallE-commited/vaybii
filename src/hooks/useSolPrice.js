"use client";
import { useState, useEffect } from 'react';

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;
const FALLBACK = 150;

export function useSolPrice() {
  const [price, setPrice] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrice = async () => {
      if (!WORKER_URL) { setLoading(false); return; }
      try {
        const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${SOL_MINT}`);
        if (!res.ok) {
          console.warn("SOL price fetch failed:", res.status);
          setLoading(false);
          return;
        }
        const data = await res.json();
        const p = data[SOL_MINT]?.usdPrice;
        if (p > 0) setPrice(p);
      } catch (err) {
        console.warn("SOL price fetch error:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPrice();
    const id = setInterval(fetchPrice, 120000);
    return () => clearInterval(id);
  }, []);

  return { price, loading };
}