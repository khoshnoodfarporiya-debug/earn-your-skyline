/**
 * MOVE MY PROGRESS
 *
 * Everything the game keeps lives in this browser's storage, under keys that
 * start `career-tycoon`. On an iPhone that is a trap the owner walked into
 * (28 Nov 2026): Safari and the same game added to the Home Screen keep
 * separate storage, so installing the game after playing in Safari opens it
 * empty. The same is true of a second phone, or a new browser.
 *
 * This file turns every one of those keys into one code a player can copy,
 * and turns a pasted code back into the keys. Nothing is sent anywhere: the
 * code is carried by the player's own clipboard.
 *
 * The code is the keys as JSON, gzipped when the browser can (every browser
 * the game supports has `CompressionStream`; the plain form is the fallback),
 * then base64, behind a short prefix so a stray paste is recognised as not
 * ours. The keys are copied raw on purpose, as the crash screen's backup is
 * (`app/error.tsx`): the game's own validators check each save when it is
 * loaded, so a bad save in a good code is refused the same way any bad save
 * is, and this file does not have to know what a save looks like.
 */

export const STORAGE_PREFIX = "career-tycoon";
const PLAIN = "EYS1:";
const ZIPPED = "EYS1z:";
const GAME = "earn-your-skyline";

export type SavedKeys = Record<string, string>;

/** Every key the game owns in this storage. */
export function collectKeys(storage: Storage): SavedKeys {
  const out: SavedKeys = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) out[key] = storage.getItem(key) ?? "";
  }
  return out;
}

/** Whether there is anything here a pasted code would replace. */
export const hasProgress = (storage: Storage): boolean =>
  Object.keys(collectKeys(storage)).some((k) => k.includes("players"));

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function fromBase64(text: string): Uint8Array {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: GenericTransformStream): Promise<Uint8Array> {
  const piped = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

const canZip = () =>
  typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";

/** The code for these keys. */
export async function encodeProgress(keys: SavedKeys): Promise<string> {
  const json = JSON.stringify({ game: GAME, v: 1, keys });
  const bytes = new TextEncoder().encode(json);
  if (canZip()) return ZIPPED + toBase64(await pipe(bytes, new CompressionStream("gzip")));
  return PLAIN + toBase64(bytes);
}

/** Why a code was refused, in words for the player. */
export class TransferError extends Error {}

const INCOMPLETE = "That code isn't complete. Copy the whole code and paste it again.";

/** The keys in a pasted code, or a `TransferError` saying why not. */
export async function decodeProgress(code: string): Promise<SavedKeys> {
  /* Messaging apps wrap long text; the code has no spaces of its own. */
  const text = code.replace(/\s+/g, "");
  if (!text) throw new TransferError("Paste the code first.");
  const zipped = text.startsWith(ZIPPED);
  if (!zipped && !text.startsWith(PLAIN)) {
    throw new TransferError("That isn't a code from this game. It starts with EYS1.");
  }
  let json: string;
  try {
    let bytes = fromBase64(text.slice(zipped ? ZIPPED.length : PLAIN.length));
    if (zipped) {
      if (!canZip()) {
        throw new TransferError("This browser can't open that code. Update it and try again.");
      }
      bytes = await pipe(bytes, new DecompressionStream("gzip"));
    }
    json = new TextDecoder().decode(bytes);
  } catch (e) {
    if (e instanceof TransferError) throw e;
    throw new TransferError(INCOMPLETE);
  }
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new TransferError(INCOMPLETE);
  }
  const d = data as { game?: unknown; keys?: unknown };
  if (!d || d.game !== GAME || !d.keys || typeof d.keys !== "object") {
    throw new TransferError("That isn't a code from this game.");
  }
  const keys: SavedKeys = {};
  for (const [k, v] of Object.entries(d.keys as Record<string, unknown>)) {
    if (!k.startsWith(STORAGE_PREFIX) || typeof v !== "string") {
      throw new TransferError("That code has something in it that isn't from this game.");
    }
    keys[k] = v;
  }
  if (!Object.keys(keys).some((k) => k.includes("players"))) {
    throw new TransferError("That code has no players in it.");
  }
  return keys;
}

/**
 * Replace this storage's progress with these keys. All or nothing: if the
 * browser refuses a write (full, or private mode), what was here before is
 * put back and the error is thrown.
 */
export function applyProgress(storage: Storage, keys: SavedKeys): void {
  const before = collectKeys(storage);
  const clear = () => Object.keys(collectKeys(storage)).forEach((k) => storage.removeItem(k));
  clear();
  try {
    for (const [k, v] of Object.entries(keys)) storage.setItem(k, v);
  } catch {
    clear();
    for (const [k, v] of Object.entries(before)) storage.setItem(k, v);
    throw new TransferError("This browser wouldn't save it. Free some space and try again.");
  }
}
