"use client";

import { tr, trx } from "@/lib/i18n/core";
import { useEffect, useRef, useState } from "react";
import {
  TransferError,
  applyProgress,
  collectKeys,
  decodeProgress,
  encodeProgress,
  hasProgress,
} from "@/lib/game/transfer";

/**
 * "Move my progress": a code to take the game somewhere else, and a box to
 * paste one in. See `lib/game/transfer.ts` for why an iPhone needs it.
 *
 * A native <dialog> with `showModal()`, as the What's new list is
 * (`BetaBadge`), so focus, Escape and the inert page behind come from the
 * browser. Replacing what is already here takes a second tap, because it
 * cannot be undone.
 */
export function MoveProgress({
  className = "btn btn-quiet btn-sm",
  label = "Move my progress",
}: {
  className?: string;
  label?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  const reset = () => {
    setCode("");
    setCopied(false);
    setPaste("");
    setError(null);
    setConfirming(false);
  };

  const make = async () => {
    setBusy(true);
    try {
      setCode(await encodeProgress(collectKeys(window.localStorage)));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      /* No clipboard permission: the code is selected for a manual copy. */
      const box = document.getElementById("move-code") as HTMLTextAreaElement | null;
      box?.select();
    }
  };

  const bring = async () => {
    setError(null);
    setBusy(true);
    try {
      const keys = await decodeProgress(paste);
      if (hasProgress(window.localStorage) && !confirming) {
        setConfirming(true);
        return;
      }
      applyProgress(window.localStorage, keys);
      window.location.reload();
    } catch (e) {
      setConfirming(false);
      setError(e instanceof TransferError ? e.message : "That code didn't work. Try copying it again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={className}
      >
        {trx(label)}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="move-title"
        className="w-[min(92vw,30rem)] rounded-lg border border-rule bg-card p-0 text-ink backdrop:bg-black/70"
        onClose={() => {
          setOpen(false);
          reset();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        {open && (
          <>
            <div className="form-head px-5 py-3">
              <h2 id="move-title" className="t-card">
                {tr("Move my progress")}
              </h2>
            </div>
            <div className="scroll-thin max-h-[70vh] overflow-y-auto px-5 py-4">
              <p className="text-[13px] leading-relaxed text-ink-soft">
                {tr("Your game is saved in this browser only. To play somewhere else (the game on your Home Screen, another phone, another browser), copy your code here and paste it there.")}
              </p>

              <section aria-labelledby="move-take" className="mt-4">
                <h3 id="move-take" className="text-[14px] font-semibold text-ink">
                  {tr("Take it with you")}
                </h3>
                {code ? (
                  <>
                    <textarea
                      id="move-code"
                      readOnly
                      value={code}
                      rows={3}
                      aria-label={tr("Your progress code")}
                      onFocus={(e) => e.currentTarget.select()}
                      className="num mt-2 w-full resize-none break-all rounded-form border border-rule bg-paper px-3 py-2 text-[11px] text-ink-soft outline-none focus:border-clinical"
                    />
                    <button type="button" onClick={copy} className="btn btn-primary mt-2 w-full">
                      {copied ? tr("Copied") : tr("Copy code")}
                    </button>
                    <p className="mt-2 text-[12px] leading-snug text-ink-faint" aria-live="polite">
                      {copied
                        ? tr("Now open the game where you want to play and paste it under Bring it here.")
                        : tr("It holds every player and run on this device.")}
                    </p>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={make}
                    disabled={busy}
                    className="btn btn-secondary mt-2 w-full"
                  >
                    {tr("Make my code")}
                  </button>
                )}
              </section>

              <section aria-labelledby="move-bring" className="mt-5 border-t border-rule-soft pt-4">
                <h3 id="move-bring" className="text-[14px] font-semibold text-ink">
                  {tr("Bring it here")}
                </h3>
                <textarea
                  value={paste}
                  onChange={(e) => {
                    setPaste(e.target.value);
                    setError(null);
                    setConfirming(false);
                  }}
                  rows={3}
                  aria-label={tr("Paste a progress code")}
                  placeholder={tr("Paste your code")}
                  className="num mt-2 w-full resize-none break-all rounded-form border border-rule bg-paper px-3 py-2 text-[12px] text-ink outline-none placeholder:text-ink-faint focus:border-clinical"
                />
                {error && (
                  <p role="alert" className="mt-1 text-[12.5px] text-alarm">
                    {error}
                  </p>
                )}
                {confirming && (
                  <p role="alert" className="mt-1 text-[12.5px] text-caution">
                    {tr("This replaces everything saved in this browser. Tap again to replace it.")}
                  </p>
                )}
                <button
                  type="button"
                  onClick={bring}
                  disabled={busy || !paste.trim()}
                  className="btn btn-secondary mt-2 w-full"
                >
                  {confirming ? tr("Replace what's here") : tr("Bring it here")}
                </button>
              </section>
            </div>
            <div className="border-t border-rule-soft p-3">
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="btn btn-quiet w-full"
              >
                {tr("Close")}
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
