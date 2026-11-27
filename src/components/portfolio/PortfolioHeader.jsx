import { IoRefresh, IoLogOut } from "react-icons/io5";
import { shorten } from "@/lib/format";

export default function PortfolioHeader({ walletAddress, onRefresh, onDisconnect }) {
  return (
    <div className="flex justify-between items-start">
      <div className="max-w-[70%]">
        <h1 className="text-2xl font-bold text-white mb-1">Portfolio</h1>
        <p className="text-xs sm:text-sm text-[var(--text-dim)] font-mono break-all leading-tight">
          {shorten(walletAddress)}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onRefresh}
          className="p-2 rounded-lg glass hover:border-[var(--primary)]/40 transition-colors"
          aria-label="Refresh"
        >
          <IoRefresh className="text-[var(--text-muted)]" />
        </button>
        <button
          onClick={onDisconnect}
          className="p-2 rounded-lg glass hover:border-[var(--danger)]/40 transition-colors"
          aria-label="Disconnect"
        >
          <IoLogOut className="text-[var(--text-muted)]" />
        </button>
      </div>
    </div>
  );
}