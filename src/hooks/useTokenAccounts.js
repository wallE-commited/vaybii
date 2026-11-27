// src/hooks/useTokenAccounts.js
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { createSolanaRpc, address } from "@solana/kit";
import { TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";
import { TOKEN_2022_PROGRAM_ADDRESS } from "@solana-program/token-2022"; // Make sure this is installed
import { enrichTokens } from "@/lib/enrichTokens";

const rpc = createSolanaRpc(
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com"
);

export function useTokenAccounts(walletAddress, { refreshIntervalMs = 120000 } = {}) {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const fetchTokens = useCallback(async () => {
    if (!walletAddress) {
      setTokens([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const owner = address(walletAddress);
      
      // 1. Fetch from both token programs simultaneously
      const [legacyAccounts, token2022Accounts] = await Promise.all([
        rpc.getTokenAccountsByOwner(owner, { programId: TOKEN_PROGRAM_ADDRESS }, { encoding: "jsonParsed" }).send(),
        rpc.getTokenAccountsByOwner(owner, { programId: TOKEN_2022_PROGRAM_ADDRESS }, { encoding: "jsonParsed" }).send(),
      ]);

      // 2. Combine and parse the results
      const allAccounts = [...legacyAccounts.value, ...token2022Accounts.value];
      
      const parsedTokens = allAccounts
        .map((acct) => {
          const info = acct.account.data.parsed.info;
          const amount = Number(info.tokenAmount.amount);
          if (amount === 0) return null; // Filter out empty accounts
          
          return {
            mint: info.mint,
            amount: amount / 10 ** info.tokenAmount.decimals,
            decimals: info.tokenAmount.decimals,
            tokenAccount: acct.pubkey,
            // programId: acct.account.owner // Useful for later if needed
          };
        })
        .filter(Boolean);

      const enriched = await enrichTokens(parsedTokens);
    if (mountedRef.current) setTokens(enriched);
    } catch (err) {
      console.warn("Token fetch failed:", err);
      if (mountedRef.current) setError(err.message || "Failed to fetch tokens");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [walletAddress]);

  useEffect(() => {
    fetchTokens();
    if (refreshIntervalMs > 0 && walletAddress) {
      intervalRef.current = setInterval(fetchTokens, refreshIntervalMs);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [fetchTokens, refreshIntervalMs, walletAddress]);

  return { tokens, loading, error, refresh: fetchTokens };
}