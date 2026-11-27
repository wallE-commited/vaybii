export default function TraderRow({ trader }) {
  return (
    <div className="flex items-center justify-between p-3 glass rounded-xl">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-xs font-bold text-[var(--text-dim)] w-6 text-right">
          #{trader.rank}
        </span>
        <span className="text-sm font-mono text-white truncate">{trader.address}</span>
      </div>
      <div className="flex items-center gap-4 text-xs">
        <div className="text-right hidden sm:block">
          <span className="text-[var(--text-dim)]">Vol </span>
          <span className="text-white font-medium">${trader.volume.toFixed(2)}</span>
        </div>
        <div className="text-right">
          <span className="text-[var(--text-dim)]">PnL </span>
          <span
            className={`font-medium ${
              trader.profit >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"
            }`}
          >
            {trader.profit >= 0 ? "+" : ""}
            {trader.profit.toFixed(1)}%
          </span>
        </div>
        <div className="text-right hidden sm:block">
          <span className="text-[var(--text-dim)]">Trades </span>
          <span className="text-white font-medium">{trader.trades}</span>
        </div>
      </div>
    </div>
  );
}