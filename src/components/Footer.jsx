"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[#161719] pt-16 pb-12 text-sm text-[var(--text-muted)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12">
          {/* Logo Column */}
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-bold text-white tracking-tight">
              vaybii
            </Link>
            <p className="mt-3 text-xs text-[var(--text-dim)] leading-relaxed">
              Non-custodial Solana memecoin trading platform.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Product</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="#ticker" className="hover:text-white transition-colors">New Pairs</Link></li>
              <li><Link href="/portfolio" className="hover:text-white transition-colors">Portfolio</Link></li>
              <li><Link href="/wallet/create" className="hover:text-white transition-colors">Create Wallet</Link></li>
              <li><Link href="/wallet/import" className="hover:text-white transition-colors">Import Keyphrase</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="#how-it-works" className="hover:text-white transition-colors">How it works</Link></li>
              <li><Link href="#faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><span className="text-[var(--text-dim)] cursor-not-allowed">Docs</span></li>
              <li><span className="text-[var(--text-dim)] cursor-not-allowed">Status</span></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Legal</h4>
            <ul className="space-y-2.5 text-xs">
              <li><span className="text-[var(--text-dim)] cursor-not-allowed">Terms</span></li>
              <li><span className="text-[var(--text-dim)] cursor-not-allowed">Privacy</span></li>
              <li><Link href="#risk-notice" className="hover:text-white transition-colors">Risk Disclosure</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row justify-between items-center text-xs text-[var(--text-dim)] space-y-3 sm:space-y-0">
          <p>© 2026 Vaybii. Non-custodial software. Not financial advice.</p>
          <p>Card payments processed by PayGate.to.</p>
        </div>
      </div>
    </footer>
  );
}