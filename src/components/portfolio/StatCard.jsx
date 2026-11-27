export default function StatCard({ label, value, sub, icon }) {
  return (
    <div className="glass p-4 rounded-2xl flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--text-muted)] font-medium">{label}</span>
        {icon && <span className="text-[var(--primary)] text-lg">{icon}</span>}
      </div>
      <span className="text-xl sm:text-2xl font-bold text-white">{value}</span>
      {sub && <span className="text-xs text-[var(--text-dim)]">{sub}</span>}
    </div>
  );
}