import { IoWallet, IoFlash } from "react-icons/io5";
import StatCard from "./StatCard";

const Skeleton = () => (
  <span className="inline-block h-6 w-24 bg-white/10 rounded animate-pulse" />
);

export default function BalanceCards({
  balanceSol,
  solToUsdRate,
  loading,
  tokenUsdTotal = 0,
}) {
  const solUsd = (balanceSol || 0) * (solToUsdRate || 0);
  const totalUsd = solUsd + (tokenUsdTotal || 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <StatCard
        label="Total Portfolio"
        value={loading ? <Skeleton /> : `$${totalUsd.toFixed(2)}`}
        sub={
          tokenUsdTotal > 0
            ? `SOL $${solUsd.toFixed(2)} · Tokens $${tokenUsdTotal.toFixed(2)}`
            : "+0.00% P&L"
        }
        icon={<IoWallet />}
      />
      <StatCard
        label="SOL Balance"
        value={loading ? <Skeleton /> : `${(balanceSol || 0).toFixed(4)} SOL`}
        sub={`≈ $${solUsd.toFixed(2)}`}
        icon={<IoFlash />}
      />
    </div>
  );
}