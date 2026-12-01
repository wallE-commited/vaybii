// src/hooks/useSolPrice.js
"use client";
import { useState, useEffect } from 'react';

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export function useSolPrice() {
  const [price, setPrice] = useState(0);
  const [loading, setLoading] = useState(true);
const FALLBACK = 150;

useEffect(() => {
  const fetchPrice = async () => {
    if (!WORKER_URL) return;
    try {
      const res = await fetch(`${WORKER_URL}/jupiter/price/v3?ids=${SOL_MINT}`);
      if (!res.ok) {
        console.warn("SOL price fetch failed:", res.status);
        return; // keep previous price
      }
      const data = await res.json();
      const p = data[SOL_MINT]?.usdPrice;
      if (p > 0) setPrice(p);
    } catch (err) {
      console.warn("SOL price fetch error:", err.message);
    }
  };
  fetchPrice();
  const id = setInterval(fetchPrice, 120000);
  return () => clearInterval(id);
}, []);
  return { price, loading };
}