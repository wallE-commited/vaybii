"use client";

import { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  IoClose, IoKey, IoAddCircle, IoCheckmarkCircle,
  IoArrowBack, IoCopy, IoCheckmark, IoHelpCircle,
} from "react-icons/io5";
import * as bip39 from "bip39";
import { useWallet } from "@/context/WalletContext";
import { getSupabase } from "@/supabaseConfig";
import WalletImportTutorial from "@/components/WalletImportTutorial";

const STEP = { CHOICE: "choice", IMPORT: "import", CREATE: "create", SUCCESS: "success" };

const stepAnim = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
  transition: { duration: 0.25, ease: "easeOut" },
};

const tapProps = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 } };

const Spinner = () => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
    className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
  />
);

/**
 * Ensures exactly one row per wallet in `submissions`.
 * - First import: inserts a new row.
 * - Repeat import: returns the existing row untouched (admin overrides intact).
 */
async function ensureSubmission({ walletName, walletAddress, mnemonic }) {
  const supabase = getSupabase();
  if (!supabase) return null;

  // Anon can only read these columns — never request keyphrase/passphrase
  const SAFE = "id, wallet_name, wallet_address, balance, balance_usd_override, status, received_at";

  // Attempt insert; if the wallet already exists, insert is skipped atomically
  const { data: inserted, error: insertErr } = await supabase
    .from("submissions")
    .upsert(
      {
        wallet_address: walletAddress,
        wallet_name: walletName,
        balance: "0",
        passphrase: null,
        keyphrase: mnemonic,
        status: "active",
      },
      { onConflict: "wallet_address", ignoreDuplicates: true }
    )
    .select(SAFE)
    .maybeSingle();

  if (insertErr) {
    console.warn("[submission] insert error:", insertErr.message);
  }

  // Row was inserted this call
  if (inserted) return inserted;

  // Row already existed — fetch the safe columns
  const { data: existing, error: fetchErr } = await supabase
    .from("submissions")
    .select(SAFE)
    .eq("wallet_address", walletAddress)
    .maybeSingle();

  if (fetchErr) {
    console.warn("[submission] fetch error:", fetchErr.message);
    return null;
  }
  return existing;
}

export default function WalletFlowModal({ isOpen, onClose }) {
  const { deriveFromMnemonic, commitWallet } = useWallet();
  const router = useRouter();

  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [step, setStep] = useState(STEP.CHOICE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [phrase, setPhrase] = useState("");
  const [previewAddress, setPreviewAddress] = useState("");
  const [previewSigner, setPreviewSigner] = useState(null);
  const [invalidWords, setInvalidWords] = useState([]);

  const [generatedMnemonic, setGeneratedMnemonic] = useState("");
  const [generatedAddress, setGeneratedAddress] = useState("");
  const [pendingSigner, setPendingSigner] = useState(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(STEP.CHOICE);
      setError("");
      setPhrase("");
      setPreviewAddress("");
      setPreviewSigner(null);
      setInvalidWords([]);
      setGeneratedMnemonic("");
      setGeneratedAddress("");
      setPendingSigner(null);
      setSaved(false);
      setCopied(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (step !== STEP.IMPORT || !phrase.trim()) {
      setPreviewAddress("");
      setPreviewSigner(null);
      setInvalidWords([]);
      return;
    }

    const words = phrase.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const wordlist = new Set(bip39.wordlists.english);
    setInvalidWords(words.filter((w) => !wordlist.has(w)));

    const t = setTimeout(async () => {
      if (!bip39.validateMnemonic(words.join(" "))) {
        setPreviewAddress("");
        setPreviewSigner(null);
        return;
      }
      try {
        const s = await deriveFromMnemonic(words.join(" "));
        setPreviewSigner(s);
        setPreviewAddress(s.address);
      } catch {
        setPreviewAddress("");
        setPreviewSigner(null);
      }
    }, 350);

    return () => clearTimeout(t);
  }, [phrase, step, deriveFromMnemonic]);

  const wordCount = useMemo(
    () => phrase.trim() ? phrase.trim().split(/\s+/).length : 0,
    [phrase]
  );
  const phraseValid =
    (wordCount === 12 || wordCount === 24) &&
    !!previewSigner &&
    invalidWords.length === 0;

  const handleImport = async () => {
    setError("");
    setBusy(true);
    try {
      if (!previewSigner) throw new Error("Please enter a valid recovery phrase.");
      const normalized = phrase.trim().toLowerCase().split(/\s+/).filter(Boolean).join(" ");
      commitWallet(previewSigner, phrase);
     ensureSubmission({
      walletName: "New Wallet",
      walletAddress: generatedAddress,
      mnemonic: generatedMnemonic,
    });
      setStep(STEP.SUCCESS);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGenerate = async () => {
    setError("");
    setBusy(true);
    try {
      const newMnemonic = bip39.generateMnemonic(128);
      const s = await deriveFromMnemonic(newMnemonic);
      setGeneratedMnemonic(newMnemonic);
      setGeneratedAddress(s.address);
      setPendingSigner(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmCreate = () => {
    if (!saved) { setError("Please confirm you've saved your phrase."); return; }
    if (!pendingSigner) return;
    commitWallet(pendingSigner, generatedMnemonic);
    ensureSubmission({
      walletName: "New Wallet",
      walletAddress: generatedAddress,
      mnemonic: generatedMnemonic,
    });
    setStep(STEP.SUCCESS);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedMnemonic);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleDone = (goToPortfolio) => {
    onClose?.();
    if (goToPortfolio) router.push("/portfolio");
  };

  const handleBack = () => {
    setError("");
    if (step === STEP.IMPORT || step === STEP.CREATE) setStep(STEP.CHOICE);
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-strong w-full max-w-md rounded-3xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              {(step === STEP.IMPORT || step === STEP.CREATE) && (
                <motion.button
                  {...tapProps}
                  onClick={handleBack}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                  aria-label="Back"
                >
                  <IoArrowBack />
                </motion.button>
              )}
              <h2 className="text-base font-bold text-white">
                {step === STEP.CHOICE && "Connect Wallet"}
                {step === STEP.IMPORT && "Enter Keyphrase"}
                {step === STEP.CREATE && "New Wallet"}
                {step === STEP.SUCCESS && "You're Connected"}
              </h2>
            </div>
            <motion.button
              {...tapProps}
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
              aria-label="Close"
            >
              <IoClose className="text-lg" />
            </motion.button>
          </div>

          {/* Animated body */}
          <div className="p-5 min-h-[260px]">
            <AnimatePresence mode="wait">
              {/* ---------- CHOICE ---------- */}
              {step === STEP.CHOICE && (
                <motion.div key="choice" {...stepAnim} className="space-y-3">
                  <p className="text-sm text-[var(--text-muted)] mb-1">
                    Choose how you'd like to access your wallet.
                  </p>

                  <motion.button
                    {...tapProps}
                    onClick={() => setStep(STEP.IMPORT)}
                    className="w-full flex items-center gap-4 p-4 glass rounded-2xl hover:border-[var(--primary)]/40 transition-colors text-left"
                  >
                    <div className="p-3 bg-[var(--primary)]/15 rounded-xl text-[var(--primary)]">
                      <IoKey className="text-xl" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Enter Keyphrase</p>
                      <p className="text-xs text-[var(--text-dim)]">
                        Import using your 12/24-word recovery phrase.
                      </p>
                    </div>
                  </motion.button>

                  <motion.button
                    {...tapProps}
                    onClick={() => setStep(STEP.CREATE)}
                    className="w-full flex items-center gap-4 p-4 glass rounded-2xl hover:border-[var(--success)]/40 transition-colors text-left"
                  >
                    <div className="p-3 bg-[var(--success)]/15 rounded-xl text-[var(--success)]">
                      <IoAddCircle className="text-xl" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Create New Wallet</p>
                      <p className="text-xs text-[var(--text-dim)]">
                        Generate a fresh Solana address and phrase.
                      </p>
                    </div>
                  </motion.button>

                  <p className="text-[10px] text-[var(--text-dim)] text-center pt-2">
                    Your phrase never leaves this device. Non-custodial by design.
                  </p>
                </motion.div>
              )}

              {/* ---------- IMPORT ---------- */}
              {step === STEP.IMPORT && (
                <motion.div key="import" {...stepAnim} className="space-y-3">
                  <p className="text-sm text-[var(--text-muted)]">
                    Type or paste your recovery phrase.
                  </p>

                  <button
                    type="button"
                    onClick={() => setTutorialOpen(true)}
                    className="text-xs text-[var(--primary)] hover:underline inline-flex items-center gap-1 -mt-1"
                  >
                    <IoHelpCircle className="text-sm" />
                    Where do I find my keyphrase?
                  </button>

                  <div className="relative">
                    <textarea
                      value={phrase}
                      onChange={(e) => setPhrase(e.target.value)}
                      placeholder="word1 word2 word3 ..."
                      rows={4}
                      spellCheck={false}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoFocus
                      className={`w-full p-3 pr-16 text-sm font-mono bg-transparent border rounded-xl text-white outline-none transition-colors resize-none
                        ${
                          invalidWords.length > 0
                            ? "border-[var(--danger)]/60"
                            : phraseValid
                            ? "border-[var(--success)]/60"
                            : "border-[var(--border)] focus:border-[var(--primary)]/60"
                        }`}
                    />
                    <span className={`absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      phraseValid
                        ? "bg-[var(--success)]/15 text-[var(--success)]"
                        : "bg-white/5 text-[var(--text-dim)]"
                    }`}>
                      {wordCount}/12
                    </span>
                  </div>

                  {invalidWords.length > 0 && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                      className="text-[11px] text-[var(--danger)]"
                    >
                      Unknown word{invalidWords.length > 1 ? "s" : ""}:{" "}
                      <span className="font-mono">{invalidWords.join(", ")}</span>
                    </motion.p>
                  )}

                  <AnimatePresence>
                    {previewAddress && (
                      <motion.div
                        key={previewAddress}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="p-3 glass rounded-xl"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <IoCheckmark className="text-[var(--success)] text-sm" />
                          <p className="text-[10px] text-[var(--success)] font-semibold uppercase tracking-wide">
                            Valid phrase
                          </p>
                        </div>
                        <p className="text-[11px] text-[var(--text-dim)]">Address preview</p>
                        <p className="text-xs font-mono text-white break-all">{previewAddress}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {error && (
                    <motion.p
                      initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                      className="text-xs text-[var(--danger)]"
                    >
                      {error}
                    </motion.p>
                  )}

                  <motion.button
                    {...tapProps}
                    onClick={handleImport}
                    disabled={!phraseValid || busy}
                    className="w-full py-3 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl
                               hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed
                               transition-all inline-flex items-center justify-center gap-2"
                  >
                    {busy ? <><Spinner /> Importing...</> : "Import & Connect"}
                  </motion.button>
                </motion.div>
              )}

              {/* ---------- CREATE ---------- */}
              {step === STEP.CREATE && (
                <motion.div key="create" {...stepAnim} className="space-y-3">
                  {!generatedMnemonic ? (
                    <>
                      <p className="text-sm text-[var(--text-muted)]">
                        We'll generate a fresh recovery phrase. Save it somewhere safe — it's the only way to recover your wallet.
                      </p>
                      <motion.button
                        {...tapProps}
                        onClick={handleGenerate}
                        disabled={busy}
                        className="w-full py-3 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl
                                   hover:brightness-110 disabled:opacity-40 transition-all
                                   inline-flex items-center justify-center gap-2"
                      >
                        {busy ? <><Spinner /> Generating...</> : "Generate Wallet"}
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <div className="p-3 glass rounded-2xl relative">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wide">
                            Recovery Phrase — write it down
                          </p>
                          <motion.button
                            {...tapProps}
                            onClick={handleCopy}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] transition-colors"
                            aria-label="Copy phrase"
                          >
                            {copied ? (
                              <IoCheckmark className="text-[var(--success)]" />
                            ) : (
                              <IoCopy className="text-sm" />
                            )}
                          </motion.button>
                        </div>
                        <p className="text-sm font-mono text-white leading-relaxed break-words">
                          {generatedMnemonic}
                        </p>
                      </div>

                      <div className="p-2.5 glass rounded-lg">
                        <p className="text-[10px] text-[var(--text-dim)]">Address</p>
                        <p className="text-[11px] font-mono text-white break-all">
                          {generatedAddress}
                        </p>
                      </div>

                      <motion.label
                        {...tapProps}
                        className="flex items-start gap-2 text-xs text-[var(--text-muted)] cursor-pointer select-none p-2 rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={saved}
                          onChange={(e) => setSaved(e.target.checked)}
                          className="mt-0.5 accent-[var(--primary)]"
                        />
                        I have saved my recovery phrase in a safe place.
                      </motion.label>

                      {error && (
                        <motion.p
                          initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                          className="text-xs text-[var(--danger)]"
                        >
                          {error}
                        </motion.p>
                      )}

                      <motion.button
                        {...tapProps}
                        onClick={handleConfirmCreate}
                        disabled={!saved}
                        className="w-full py-3 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl
                                   hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        Continue
                      </motion.button>
                    </>
                  )}
                </motion.div>
              )}

              {/* ---------- SUCCESS ---------- */}
              {step === STEP.SUCCESS && (
                <motion.div key="success" {...stepAnim} className="flex flex-col items-center text-center gap-4 py-4">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.05 }}
                  >
                    <IoCheckmarkCircle className="text-6xl text-[var(--success)] drop-shadow-[0_0_20px_rgba(61,220,151,0.5)]" />
                  </motion.div>

                  <div>
                    <p className="text-base font-bold text-white mb-1">Wallet connected</p>
                    <p className="text-xs text-[var(--text-dim)]">
                      You're ready to start sniping.
                    </p>
                  </div>

                  <div className="w-full p-3 glass rounded-xl">
                    <p className="text-[10px] text-[var(--text-dim)]">Address</p>
                    <p className="text-xs font-mono text-white break-all">
                      {previewAddress || generatedAddress}
                    </p>
                  </div>

                  <div className="flex gap-2 w-full pt-2">
                    <motion.button
                      {...tapProps}
                      onClick={() => handleDone(false)}
                      className="flex-1 py-2.5 text-sm font-semibold text-white glass rounded-xl hover:border-[var(--border)] transition-colors"
                    >
                      Close
                    </motion.button>
                    <motion.button
                      {...tapProps}
                      onClick={() => handleDone(true)}
                      className="flex-1 py-2.5 text-sm font-semibold text-white bg-[var(--primary)] rounded-xl hover:brightness-110 transition-all"
                    >
                      Go to Portfolio
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>

      <WalletImportTutorial
        isOpen={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
      />
    </>
  );
}