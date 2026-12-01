import { IoStatsChart, IoTrendingUp, IoPeople, IoTime, IoRocket } from "react-icons/io5";

export const PORTFOLIO_TABS = [
  { id: "overview", label: "Overview", icon: <IoStatsChart /> },
  { id: "trending", label: "Trending", icon: <IoTrendingUp /> },
  { id: "traders", label: "Top Traders", icon: <IoPeople /> },
  { id: "simulated", label: "Paper Trade", icon: <IoRocket /> },
  { id: "history", label: "History", icon: <IoTime /> },
];

export default function PortfolioTabs({ activeTab, onChange }) {
  return (
    <div className="grid grid-cols-5 gap-1 glass p-1 rounded-2xl">
      {PORTFOLIO_TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === tab.id
              ? "bg-[var(--primary)]/15 text-white border border-[var(--primary)]/30"
              : "text-[var(--text-dim)] hover:text-white hover:bg-white/5"
          }`}
        >
          <span className={activeTab === tab.id ? "text-[var(--primary)]" : ""}>
            {tab.icon}
          </span>
          <span className="hidden sm:inline">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}