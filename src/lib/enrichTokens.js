const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL;

export async function enrichTokens(rawTokens) {
  if (!rawTokens?.length) return [];

  const mints = rawTokens.map((t) => t.mint).join(",");
  const url = `${WORKER_URL}/jupiter/tokens/v2/search?query=${encodeURIComponent(mints)}`;

  let byMint = {};
  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      // Response is an array of token objects
      const arr = Array.isArray(data) ? data : data.tokens ?? [];
      byMint = Object.fromEntries(arr.map((t) => [t.id, t]));
    }
  } catch (err) {
    console.warn("Token enrichment failed:", err);
  }

  return rawTokens.map((raw) => {
    const meta = byMint[raw.mint] ?? {};
    const usdPrice = meta.usdPrice ?? 0;
    return {
      ...raw,
      name: meta.name ?? null,
      symbol: meta.symbol ?? null,
      icon: meta.icon ?? null,
      usdPrice,
      mcap: meta.mcap ?? null,
      fdv: meta.fdv ?? null,
      liquidity: meta.liquidity ?? null,
      holderCount: meta.holderCount ?? null,
      priceChange24h: meta.stats24h?.priceChange ?? null,
      isVerified: meta.isVerified ?? false,
      usdValue: usdPrice * raw.amount,
    };
  });
}