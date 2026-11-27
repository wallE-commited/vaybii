"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { IoFlash } from "react-icons/io5";

const STORAGE_KEY = "vaybii_auto_trade_v1";

export default function AutoTradeSwitch() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "true") setEnabled(true);
    } catch {}
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {}
  };

  return (
    <div className="glass rounded-2xl p-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            enabled ? "bg-[var(--primary)]/20" : "bg-white/5"
          }`}
        >
          <IoFlash className={enabled ? "text-[var(--primary)]" : "text-[var(--text-dim)]"} />
        </div>
        <p className="text-sm font-semibold text-white">Auto Trade</p>
      </div>

      <button
        onClick={toggle}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          enabled ? "bg-[var(--primary)]" : "bg-white/10"
        }`}
        aria-pressed={enabled}
        aria-label="Toggle Auto Trade"
      >
        <motion.span
          animate={{ x: enabled ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow"
        />
      </button>
    </div>
  );
}