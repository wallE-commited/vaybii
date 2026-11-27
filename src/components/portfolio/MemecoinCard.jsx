import Sparkline from "./Sparkline";
import { fmtUsd, fmtPrice } from "@/lib/format";

export default function MemecoinCard({ coin, onClick }) {
  return (
    <button
      onClick={() => onClick?.(coin)}
      className="glass p-4 rounded-2xl flex flex-col gap-3 text-left w-full
                 hover:border-[var(--primary)]/40 hover:shadow-[0_0_20px_rgba(87,54,255,0.15)]
                 transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[var(--primary)]/20 flex items-center justify-center overflow-hidden shrink-0">
          <img
            src={coin.image}
            alt=""
            className="w-full h-full object-cover"
            onError={(e) => (e.target.src = "/placeholder.png")}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white truncate">{coin.name}</p>
          <p className="text-xs text-[var(--text-dim)]">{coin.symbol}</p>
        </div>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            coin.change24h >= 0
              ? "bg-[var(--success)]/15 text-[var(--success)]"
              : "bg-[var(--danger)]/15 text-[var(--danger)]"
          }`}
        >
          {coin.change24h >= 0 ? "+" : ""}
          {coin.change24h.toFixed(1)}%
        </span>
      </div>

      <div className="h-12 -mx-1">
        <Sparkline data={coin.chart} positive={coin.change24h >= 0} height={48} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-[var(--text-dim)]">Price</p>
          <p className="text-white font-mono">${fmtPrice(coin.price)}</p>
        </div>
        <div>
          <p className="text-[var(--text-dim)]">Liquidity</p>
          <p className="text-white font-mono">{fmtUsd(coin.liquidity)}</p>
        </div>
      </div>
    </button>
  );
}