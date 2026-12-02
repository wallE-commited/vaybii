import { IoStatsChart, IoTrendingUp, IoPeople, IoTime, IoRocket } from "react-icons/io5";

export const PORTFOLIO_TABS = [
  {
    id: "overview",
    label: "Overview",
    icon: <IoStatsChart />,
  
  },
  {
    id: "trending",
    label: "Trending",
    icon: <IoTrendingUp />,

  },
  {
    id: "traders",
    label: "Traders",
    icon: <IoPeople />,
   
  },
  {
    id: "simulated",
    label: "Simulated",
    icon: <IoRocket />,
    
  },
  {
    id: "history",
    label: "History",
    icon: <IoTime />,
    
  },
];

export default function PortfolioTabs({ activeTab, onChange }) {
  const current = PORTFOLIO_TABS.find((t) => t.id === activeTab);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-5 gap-1 glass p-1 rounded-2xl">
        {PORTFOLIO_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 py-3 px-1 rounded-xl font-medium transition-all ${
                active
                  ? "bg-[var(--primary)]/15 text-white border border-[var(--primary)]/30"
                  : "text-[var(--text-dim)] hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <span
                className={`text-lg sm:text-xl transition-colors ${
                  active ? "text-[var(--primary)]" : ""
                }`}
              >
                {tab.icon}
              </span>
              <span className="text-[10px] sm:text-xs text-center leading-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {current?.description && (
        <p className="text-[11px] text-[var(--text-dim)] text-center px-2 leading-relaxed">
          {current.description}
        </p>
      )}
    </div>
  );
}