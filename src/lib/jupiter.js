// src/lib/jupiter.js
export async function fetchTokenMetadata(mints) {
  const res = await fetch("https://tokens.jup.ag/tokens?tags=verified");
  const all = await res.json();
  const byMint = Object.fromEntries(all.map((t) => [t.address, t]));
  return mints.map((m) => byMint[m]).filter(Boolean);
}

export async function fetchTokenPrices(mints) {
  const res = await fetch(`https://price.jup.ag/v6/price?ids=${mints.join(",")}`);
  const data = await res.json();
  return data.data; // { [mint]: { price } }
}