"use client";
import { useWallet } from "@/context/WalletContext";

export function useWalletConnection() {
  const { isConnected, walletAddress, signer, disconnect, hydrated } = useWallet();
  return { isConnected, walletAddress, signer, disconnect, hydrated };
}