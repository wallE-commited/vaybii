// src/hooks/useSolPrice.js
"use client";
import { useState, useEffect } from 'react';

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export function useSolPrice() {
  const [price, setPrice] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrice = async () => {
      if (!WORKER_URL) return;
      try {
        // Call your worker, which proxies to Jupiter
        const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${SOL_MINT}`);
        if (!res.ok) throw new Error('Price fetch failed');
        const data = await res.json();
        
        // The response is an object keyed by the mint address
        const solData = data[SOL_MINT];
        if (solData?.usdPrice) {
          setPrice(solData.usdPrice);
        }
      } catch (err) {
        console.error("Failed to fetch SOL price:", err);
        // You can keep the fallback here if you want
      } finally {
        setLoading(false);
      }
    };

    fetchPrice();
    // Refresh price every 2 minutes
    const interval = setInterval(fetchPrice, 120000);
    return () => clearInterval(interval);
  }, []);

  return { price, loading };
}