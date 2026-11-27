"use client";
import { IoClose, IoKey, IoAddCircle } from "react-icons/io5";

export default function ConnectModal({ isOpen, onClose, onSelectMethod }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass-strong w-full max-w-md rounded-3xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Connect Wallet</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
            aria-label="Close"
          >
            <IoClose className="text-xl" />
          </button>
        </div>

        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Choose how you'd like to access your Solana wallet.
        </p>

        <button
          onClick={() => onSelectMethod("import")}
          className="w-full flex items-center gap-4 p-4 glass rounded-2xl hover:border-[var(--primary)]/40 transition-all text-left"
        >
          <div className="p-3 bg-[var(--primary)]/15 rounded-xl text-[var(--primary)]">
            <IoKey className="text-xl" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Enter Keyphrase</p>
            <p className="text-xs text-[var(--text-dim)]">
              Import an existing wallet using your 12/24-word recovery phrase.
            </p>
          </div>
        </button>

        <button
          onClick={() => onSelectMethod("create")}
          className="w-full flex items-center gap-4 p-4 glass rounded-2xl hover:border-[var(--primary)]/40 transition-all text-left"
        >
          <div className="p-3 bg-[var(--success)]/15 rounded-xl text-[var(--success)]">
            <IoAddCircle className="text-xl" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Create New Wallet</p>
            <p className="text-xs text-[var(--text-dim)]">
              Generate a fresh Solana address with a new recovery phrase.
            </p>
          </div>
        </button>

        <p className="text-[10px] text-[var(--text-dim)] text-center leading-relaxed">
          Your keyphrase never leaves this device. Vaybii is non-custodial.
        </p>
      </div>
    </div>
  );
}