"use client";

import { tr } from "@/lib/i18n/core";
import { useEffect, useRef, useState } from "react";
import {
  lastSeenWord,
  localAccountStore,
  nameProblem,
  passcodeProblem,
  signIn,
  type AccountStore,
  type Player,
} from "@/lib/game/account";
import { BrandLockup } from "./BrandLockup";
import { InstallHint } from "./onboarding/InstallHint";
import { HowItWorks } from "./onboarding/HowItWorks";
import { MoveProgress } from "./MoveProgress";

/**
 * THE FRONT DOOR
 *
 * The first thing anybody sees. Create a profile, or pick the one that is
 * already here, and the game opens behind it.
 *
 * ------------------------------------------------------------- honesty
 *
 * This screen says, in plain words, that the profile lives in this browser
 * and that the passcode is not protecting anything valuable. That sentence is
 * not decoration — a sign-in page that implies more security than it has is
 * how people end up typing a password they use elsewhere into a game. The
 * copy exists to stop that, and it should not be quietly removed to make the
 * page look more professional.
 *
 * ------------------------------------------------------------- the seam
 *
 * Everything here goes through `AccountStore`, and `store` is a prop with a
 * default. Swapping the local store for a Neon-backed one is a one-line
 * change at the call site; this file does not know or care where accounts
 * live, which is exactly what "local now, Neon later" has to mean to be worth
 * saying.
 */
export function AccountGate({
  onSignedIn,
  store = localAccountStore,
}: {
  onSignedIn: (player: Player) => void;
  store?: AccountStore;
}) {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [mode, setMode] = useState<"choose" | "create">("create");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [unlocking, setUnlocking] = useState<Player | null>(null);
  const [unlockCode, setUnlockCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    store.list().then((list) => {
      if (!alive) return;
      setPlayers(list);
      /* Somebody who has played before should land on their own name, not on
         an empty form asking them to sign up again. */
      setMode(list.length > 0 ? "choose" : "create");
    });
    return () => {
      alive = false;
    };
  }, [store]);

  /* The first paint is deliberately blank rather than a flash of the wrong
     screen — the profile list is only knowable client-side. */
  if (players === null) return <div className="min-h-screen bg-void" />;

  const enter = async (player: Player) => {
    await store.touch(player.id);
    signIn(player.id);
    onSignedIn(player);
  };

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const bad = nameProblem(name, players) ?? passcodeProblem(code);
    if (bad) {
      setError(bad);
      return;
    }
    setBusy(true);
    try {
      const player = await store.create(name, code || undefined);
      await enter(player);
    } finally {
      setBusy(false);
    }
  };

  const submitUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlocking || busy) return;
    setBusy(true);
    try {
      const ok = await store.verify(unlocking.id, unlockCode);
      if (!ok) {
        setError("That is not the passcode for this profile.");
        return;
      }
      await enter(unlocking);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-void px-4 py-10">
      <div className="w-full max-w-md">
        {/* ------------------------------------------------------ the name */}
        <header className="text-center">
          <div className="flex justify-center text-left">
            <BrandLockup size="md" />
          </div>
          <p className="mt-3 text-[13.5px] leading-snug text-ink-soft">
            {tr("A career sim, one week at a time. Pick a name, then pick a life.")}
          </p>
        </header>

        {/* Before the account, on purpose: an iPhone player who installs
            the game first never has progress stranded in Safari. */}
        <HowItWorks className="mt-5" />

        <InstallHint className="mt-5" />

        <div className="mt-6 rounded-lg border border-rule bg-card p-5">
          {/* --------------------------------------------------- unlocking */}
          {unlocking ? (
            <form onSubmit={submitUnlock}>
              <h2 className="text-sm font-semibold text-ink">
                {tr("Welcome back,")} {unlocking.name}
              </h2>
              <p className="mt-1 text-xs text-ink-faint">
                {tr("This profile has a passcode on it.")}
              </p>
              <label className="mt-4 block">
                <span className="sign text-[10.5px] text-ink-faint">
                  {tr("Passcode")}
                </span>
                <input
                  autoFocus
                  type="password"
                  value={unlockCode}
                  onChange={(e) => {
                    setUnlockCode(e.target.value);
                    setError(null);
                  }}
                  className="mt-1 min-h-[44px] w-full rounded-form border border-rule bg-paper px-3 text-[14px] text-ink outline-none focus:border-clinical"
                />
              </label>
              {error && (
                <p role="alert" className="mt-2 text-xs text-alarm">
                  {error}
                </p>
              )}
              <div className="mt-4 flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="btn btn-primary flex-1"
                >
                  {tr("Play")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUnlocking(null);
                    setUnlockCode("");
                    setError(null);
                  }}
                  className="btn btn-secondary"
                >
                  {tr("Back")}
                </button>
              </div>
            </form>
          ) : mode === "choose" ? (
            /* ------------------------------------------------ choosing */
            <>
              <h2 className="text-sm font-semibold text-ink">
                {tr("Who is playing?")}
              </h2>
              <ul className="mt-3 space-y-1.5">
                {players.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        if (p.lock) setUnlocking(p);
                        else void enter(p);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-form border border-rule bg-paper px-3 py-3 text-left transition hover:border-clinical"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium text-ink">
                          {p.name}
                        </span>
                        <span className="block text-[11.5px] text-ink-faint">
                          {lastSeenWord(p)}
                          {p.lock ? tr(" · passcode") : ""}
                        </span>
                      </span>
                      <span aria-hidden className="text-ink-faint">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setMode("create");
                  setError(null);
                  setTimeout(() => nameRef.current?.focus(), 0);
                }}
                className="mt-3 w-full rounded-form border border-dashed border-rule px-3 py-2.5 text-[13px] text-ink-soft transition hover:border-clinical hover:text-clinical"
              >
                {tr("Create another account")}
              </button>
            </>
          ) : (
            /* ------------------------------------------------- creating */
            <form onSubmit={submitCreate}>
              <h2 className="text-sm font-semibold text-ink">
                {tr("Create your account")}
              </h2>

              <label className="mt-4 block">
                <span className="sign text-[10.5px] text-ink-faint">{tr("Name")}</span>
                <input
                  ref={nameRef}
                  autoFocus
                  value={name}
                  maxLength={24}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                  placeholder={tr("What should the game call you?")}
                  className="mt-1 min-h-[44px] w-full rounded-form border border-rule bg-paper px-3 text-[14px] text-ink outline-none placeholder:text-ink-faint focus:border-clinical"
                />
              </label>

              <label className="mt-3 block">
                <span className="sign text-[10.5px] text-ink-faint">
                  {tr("Passcode — optional")}
                </span>
                <input
                  type="password"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(null);
                  }}
                  placeholder={tr("Leave empty for no passcode")}
                  className="mt-1 min-h-[44px] w-full rounded-form border border-rule bg-paper px-3 text-[14px] text-ink outline-none placeholder:text-ink-faint focus:border-clinical"
                />
              </label>

              {error && (
                <p role="alert" className="mt-2 text-xs text-alarm">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn btn-primary btn-lg mt-4 w-full"
              >
                {tr("Create account and play")}
              </button>

              {players.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("choose");
                    setError(null);
                  }}
                  className="btn btn-quiet btn-sm mt-2 w-full"
                >
                  {tr("Back to the list")}
                </button>
              )}
            </form>
          )}
        </div>

        {/*
          The sentence that keeps this screen honest. See the note at the top
          of the file before shortening it.
        */}
        <p className="mt-4 text-center text-[11.5px] leading-relaxed text-ink-faint">
          {tr("This account lives in this browser and nowhere else; nothing is sent anywhere. The passcode only keeps a housemate out of your save, so do not reuse a password from somewhere that matters.")}
        </p>
        <div className="mt-2 flex justify-center">
          <MoveProgress label={tr("Playing on another device? Bring your progress")} />
        </div>
      </div>
    </main>
  );
}
