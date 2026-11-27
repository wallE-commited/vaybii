import { IoArrowDownCircle, IoPaperPlane, IoSwapHorizontal } from "react-icons/io5";

export default function QuickActions({ onDeposit, onSend, onSwap }) {
  return (
    <div className="grid grid-cols-3 gap-2">
     <button
        onClick={onSend}
        className="flex items-center justify-center gap-2 py-3 glass rounded-xl text-sm font-semibold text-white hover:border-[var(--primary)]/40 transition-all"
      >
        <IoPaperPlane className="text-[var(--primary)]" />
        Send
      </button>
    
      <button
        onClick={onDeposit}
        className="flex items-center justify-center gap-2 py-3 glass rounded-xl text-sm font-semibold text-white hover:border-[var(--success)]/40 transition-all"
      >
        <IoArrowDownCircle className="text-[var(--success)]" />
        Deposit
      </button>
     
      <button
        onClick={onSwap}
        className="flex items-center justify-center gap-2 py-3 glass rounded-xl text-sm font-semibold text-white hover:border-[var(--primary)]/40 transition-all"
      >
        <IoSwapHorizontal className="text-[var(--primary)]" />
        Swap
      </button>
    </div>
  );
}