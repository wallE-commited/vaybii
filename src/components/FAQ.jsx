"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
  {
    q: "Do I need to complete KYC?",
    a: "Not to create a wallet, and not for card purchases through PayGate.to. Some jurisdictions and payment methods may impose their own limits — if that applies to you, the checkout will tell you before you pay.",
  },
  {
    q: "Is Vaybii custodial?",
    a: "No. Your keyphrase is generated and encrypted on your device. Vaybii never holds your private keys and cannot access your funds.",
  },
  {
    q: "What happens if I lose my keyphrase?",
    a: "You lose access to the wallet, permanently. There is no reset, no support ticket, and no recovery. Back it up before you fund it.",
  },
  {
    q: "What is sniping?",
    a: "Buying a token in the first blocks after liquidity is added, before the broader market reacts. It's high-risk — you're competing with bots and you're buying tokens with no price history. Vaybii gives you the tools; sizing and timing are on you.",
  },
  {
    q: "Which tokens can I buy?",
    a: "Any Solana SPL token with a live liquidity pool that Vaybii's pair detection picks up. Card funding settles in SOL or USDC, which you then trade.",
  },
  {
    q: "What are the fees?",
    a: "Vaybii doesn't charge for wallet creation. Card purchases carry PayGate.to's processing fee, disclosed at checkout. Every trade pays Solana network fees plus a priority fee you set yourself.",
  },
  {
    q: "Does Vaybii give financial advice?",
    a: "No. Vaybii is software. Nothing on this site is a recommendation to buy or sell any token.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section id="faq" className="py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold text-white">Questions, answered straight.</h2>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={idx} className="glass overflow-hidden transition-colors border border-[var(--border)]">
            <button
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              className="w-full text-left p-6 flex justify-between items-center text-white font-semibold text-base sm:text-lg"
            >
              <span>{faq.q}</span>
              <span className="text-[var(--primary)] text-xl font-mono ml-4">
                {openIndex === idx ? "−" : "+"}
              </span>
            </button>
            <AnimatePresence>
              {openIndex === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                >
                  <div className="px-6 pb-6 text-sm text-[var(--text-muted)] leading-relaxed border-t border-[var(--border)] pt-4">
                    {faq.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}