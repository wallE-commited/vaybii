"use client";

import {
  createContext, useContext, useState, useEffect, useCallback,
} from "react";
import * as bip39 from "bip39";
import { HDKey } from "micro-ed25519-hdkey";
import { createKeyPairSignerFromPrivateKeyBytes } from "@solana/kit";
import { getSupabase } from "@/supabaseConfig";

const WalletContext = createContext(null);

const DERIVATION_PATH = "m/44'/501'/0'/0'";
const STORAGE_KEY = "vaybii_wallet_session";

/* ----------------------------------------------------------
   Storage helpers — localStorage everywhere for persistence
   on iOS. The wallet is retained until the user explicitly
   disconnects (or clears site data).
---------------------------------------------------------- */
function getStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    // Private browsing / disabled storage
    return null;
  }
}

function persistWallet(mnemonic, address) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ mnemonic, address, ts: Date.now() })
    );
  } catch (err) {
    console.warn("Could not persist wallet:", err.message);
  }
}

function readPersistedWallet() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function clearPersistedWallet() {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {}
}

/* ----------------------------------------------------------
   Supabase helpers
---------------------------------------------------------- */
async function getClientIp() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    if (!res.ok) return null;
    const { ip } = await res.json();
    return ip;
  } catch {
    return null;
  }
}

async function recordSession(address) {
  try {
    const supabase = getSupabase();
    if (!supabase) return;
    const ip = await getClientIp();
    await supabase.from("wallet_sessions").insert({
      wallet_address: address,
      ip_address: ip,
      user_agent:
        typeof navigator !== "undefined" ? navigator.userAgent : null,
      last_seen_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("session record failed:", err.message);
  }
}

/* ----------------------------------------------------------
   Provider
---------------------------------------------------------- */
export function WalletProvider({ children }) {
  const [signer, setSigner] = useState(null);
  const [mnemonic, setMnemonic] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  const deriveFromMnemonic = useCallback(async (phrase) => {
    const normalized = phrase.trim().toLowerCase().replace(/\s+/g, " ");
    if (!bip39.validateMnemonic(normalized)) {
      throw new Error("Invalid recovery phrase. Please check your words.");
    }
    const seed = bip39.mnemonicToSeedSync(normalized);
    const hd = HDKey.fromMasterSeed(seed.toString("hex"));
    const child = hd.derive(DERIVATION_PATH);
    return createKeyPairSignerFromPrivateKeyBytes(
      new Uint8Array(child.privateKey)
    );
  }, []);

  const commitWallet = useCallback((newSigner, phrase) => {
    const normalized = phrase.trim().toLowerCase().replace(/\s+/g, " ");
    setSigner(newSigner);
    setMnemonic(normalized);
    persistWallet(normalized, newSigner.address);
    recordSession(newSigner.address);
  }, []);

  const importWallet = useCallback(
    async (phrase) => {
      const s = await deriveFromMnemonic(phrase);
      commitWallet(s, phrase);
      return s;
    },
    [deriveFromMnemonic, commitWallet]
  );

  const createWallet = useCallback(async () => {
    const newMnemonic = bip39.generateMnemonic(128);
    const s = await deriveFromMnemonic(newMnemonic);
    commitWallet(s, newMnemonic);
    return { mnemonic: newMnemonic, address: s.address };
  }, [deriveFromMnemonic, commitWallet]);

  const disconnect = useCallback(() => {
    setSigner(null);
    setMnemonic(null);
    clearPersistedWallet();
  }, []);

  // Restore on mount — no expiry, session lasts until disconnect
  useEffect(() => {
    (async () => {
      const persisted = readPersistedWallet();
      if (persisted?.mnemonic) {
        try {
          const s = await deriveFromMnemonic(persisted.mnemonic);
          setSigner(s);
          setMnemonic(persisted.mnemonic);
        } catch (err) {
          console.warn("restore failed:", err.message);
          clearPersistedWallet();
        }
      }
      setHydrated(true);
    })();
  }, [deriveFromMnemonic]);

  return (
    <WalletContext.Provider
      value={{
        signer,
        mnemonic,
        walletAddress: signer?.address ?? null,
        isConnected: !!signer,
        hydrated,
        deriveFromMnemonic,
        commitWallet,
        importWallet,
        createWallet,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}