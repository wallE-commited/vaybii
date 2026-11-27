"use client";

import Link from "next/link";
import { mockPairs } from "@/lib/mockPairs";

export default function PairTicker() {
  return (
    <section id="ticker" className="w-full border-y border-[var(--border)] bg-[#161719]/80 backdrop-blur-md relative z-20 py-3.5 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
        {/* Sticky Left Label */}
        <div className="shrink-0 pr-4 sm:pr-6 border-r border-[var(--border)] bg-[#161719] z-10 flex items-center">
          <span className="text-xs font-semibold text-[var(--text-muted)] tracking-wide uppercase whitespace-nowrap">
            New pairs, as they land
          </span>
        </div>

        {/* Marquee Track */}
        <div className="overflow-hidden w-full ml-4">
          <div className="animate-marquee flex items-center space-x-6 font-mono text-xs">
            {[...mockPairs, ...mockPairs].map((pair, idx) => (
              <div key={`${pair.id}-${idx}`} className="flex items-center space-x-2 text-[var(--text-muted)] whitespace-nowrap">
                <span className="text-white font-semibold">{pair.ticker}</span>
                <span className="text-[var(--text-dim)]">·</span>
                <span>{pair.timeAgo}</span>
                <span className="text-[var(--text-dim)]">·</span>
                <span className="text-[var(--success)]">{pair.liquidity} liq</span>
                <span className="text-[var(--text-dim)]">·</span>
                <span>{pair.holders} holders</span>
                <Link href="/wallet/create" className="ml-1 text-[var(--primary)] hover:underline font-sans font-medium">
                  [Buy]
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}