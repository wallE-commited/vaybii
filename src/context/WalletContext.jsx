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
const IS_DEV = process.env.NODE_ENV === "development";

function getStorage() {
  if (typeof window === "undefined") return null;
  return IS_DEV ? window.localStorage : window.sessionStorage;
}
function persistWallet(mnemonic, address) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ mnemonic, address, ts: Date.now() }));
  } catch (err) { console.warn("persist failed:", err.message); }
}
function readPersistedWallet() {
  const storage = getStorage();
  if (!storage) return null;
  try { const raw = storage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}
function clearPersistedWallet() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}

async function getClientIp() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    if (!res.ok) return null;
    const { ip } = await res.json();
    return ip;
  } catch { return null; }
}
async function recordSession(address) {
  try {
    const supabase = getSupabase();
    if (!supabase) return; // env vars missing — skip silently
    const ip = await getClientIp();
    await supabase.from("wallet_sessions").insert({
      wallet_address: address,
      ip_address: ip,
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
      last_seen_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("session record failed:", err.message);
  }
}

export function WalletProvider({ children }) {
  const [signer, setSigner] = useState(null);
  const [mnemonic, setMnemonic] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  // Pure derivation — no state changes, safe to call for previews
  const deriveFromMnemonic = useCallback(async (phrase) => {
    const normalized = phrase.trim().toLowerCase().replace(/\s+/g, " ");
    if (!bip39.validateMnemonic(normalized)) {
      throw new Error("Invalid recovery phrase. Please check your words.");
    }
    const seed = bip39.mnemonicToSeedSync(normalized);
    const hd = HDKey.fromMasterSeed(seed.toString("hex"));
    const child = hd.derive(DERIVATION_PATH);
    return createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(child.privateKey));
  }, []);

  // Commit a derived signer to state + storage + Supabase
  const commitWallet = useCallback((newSigner, phrase) => {
    const normalized = phrase.trim().toLowerCase().replace(/\s+/g, " ");
    setSigner(newSigner);
    setMnemonic(normalized);
    persistWallet(normalized, newSigner.address);
    recordSession(newSigner.address);
  }, []);

  // Convenience wrappers (kept for backward compat)
  const importWallet = useCallback(async (phrase) => {
    const s = await deriveFromMnemonic(phrase);
    commitWallet(s, phrase);
    return s;
  }, [deriveFromMnemonic, commitWallet]);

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

  // Restore on mount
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
    <WalletContext.Provider value={{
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
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}