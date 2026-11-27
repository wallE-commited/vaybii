export const fmtUsd = (n) => {
  const v = Number(n) || 0;
  if (v >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(2)}B`;
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
  return `$${v.toFixed(2)}`;
};

export const fmtPrice = (n) => {
  const v = Number(n) || 0;
  return v < 0.01 ? v.toFixed(8) : v.toFixed(4);
};

export const shorten = (addr) =>
  addr ? `${addr.slice(0, 4)}...${addr.slice(-4)}` : "";

export const fmtPnl = (n) => {
  const v = Number(n) || 0;
  const sign = v >= 0 ? "+" : "-";
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(2)}K`;
  return `${sign}$${abs.toFixed(2)}`;
};