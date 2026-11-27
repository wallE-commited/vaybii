import { IoWallet } from "react-icons/io5";

/**
 * Placeholder — replace the inner content with your <WalletTokenList />
 * once it's wired to real data. The card shell, header, and empty state
 * are already styled to match the rest of the page.
 */
export default function WalletTokenSection({ tokenCount = 0, children }) {
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[var(--primary)]/10 rounded-lg">
            <IoWallet className="text-[var(--primary)] text-lg" />
          </div>
          <h3 className="text-white font-semibold text-sm">Your Portfolio</h3>
        </div>
        <span className="text-xs text-[var(--text-dim)] bg-black/20 px-2 py-1 rounded-full">
          {tokenCount} tokens
        </span>
      </div>
      <div className="p-4">
        {children || (
          <div className="py-4 text-center">
            <p className="text-sm text-[var(--text-dim)]">Connect a wallet to see holdings</p>
          </div>
        )}
      </div>
    </div>
  );
}