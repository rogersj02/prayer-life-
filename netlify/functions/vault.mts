/**
 * vault.mts: the only server code in Safe and Seen.
 *
 * It keeps ONE encrypted copy of a journal per passphrase, and nothing else.
 * The phone encrypts the journal before sending it, so this function (and
 * Netlify) only ever sees scrambled text it cannot read.
 *
 *   GET    /api/vault   -> the encrypted copy (404 if none yet)
 *   PUT    /api/vault   -> save a new encrypted copy
 *   DELETE /api/vault   -> remove the encrypted copy (and its photos)
 *
 *   GET    /api/vault/photos/:id  -> one encrypted photo of a handwritten page
 *   PUT    /api/vault/photos/:id  -> save it (photos never change, so no If-Match)
 *   DELETE /api/vault/photos/:id  -> remove it
 *
 * Every request carries "Authorization: Bearer <token>". The token is derived
 * on the phone from the passphrase; it is never stored here. The blob's key
 * is a SHA-256 hash of the token, so even the storage key reveals nothing.
 *
 * Writes are conditional (If-Match / only-if-new) so two devices saving at the
 * same moment can't silently overwrite each other: the loser gets 412, pulls
 * the newer copy, merges and tries again.
 */
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

const MAX_BYTES = 4 * 1024 * 1024; // ~4 MB of encrypted journal is years of entries
const MAX_PHOTO_BYTES = 3 * 1024 * 1024; // one shrunk, encrypted photo is well under this
const PHOTO_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/; // 32 random-looking bytes, base64url

const noStore = { "cache-control": "no-store" };

function reply(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { ...noStore, ...headers } });
}

async function storageKeyFor(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** A saved copy must look like the app's encrypted envelope and nothing else. */
function isEnvelope(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return v.v === 1 && typeof v.iv === "string" && typeof v.ct === "string" && Object.keys(v).length === 3;
}

async function photo(req: Request, store: ReturnType<typeof getStore>, key: string, id: string) {
  if (!PHOTO_ID_PATTERN.test(id)) return reply({ error: "bad_request" }, 400);
  const photoKey = `${key}/photos/${id}`;

  if (req.method === "GET") {
    const data = await store.get(photoKey, { type: "text" });
    if (data === null) return reply({ error: "not_found" }, 404);
    return new Response(data, { headers: { ...noStore, "content-type": "application/json" } });
  }
  if (req.method === "PUT") {
    const body = await req.text();
    if (body.length > MAX_PHOTO_BYTES) return reply({ error: "too_large" }, 413);
    let parsed: unknown;
    try {
      parsed = JSON.parse(body);
    } catch {
      return reply({ error: "bad_request" }, 400);
    }
    if (!isEnvelope(parsed)) return reply({ error: "bad_request" }, 400);
    await store.set(photoKey, body);
    return reply({ ok: true });
  }
  if (req.method === "DELETE") {
    await store.delete(photoKey);
    return reply({ ok: true });
  }
  return reply({ error: "method_not_allowed" }, 405);
}

/**
 * Netlify's network compresses replies and adds a suffix to their ETag
 * ("abc" becomes "abc-df"), and may mark it weak (W/"abc"). Undo both, or a
 * device with the newest copy looks out of date and can never save.
 */
function cleanEtag(value: string | null): string | null {
  return value ? value.trim().replace(/^W\//, "").replace(/-(?:df|gzip|gz|br|zstd)(?="?$)/, "") : null;
}

export default async (req: Request, context: Context) => {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!TOKEN_PATTERN.test(token)) return reply({ error: "unauthorized" }, 401);

  const key = await storageKeyFor(token);
  const store = getStore({ name: "safe-and-seen-vaults", consistency: "strong" });

  const photoId = context.params?.id;
  if (photoId) return photo(req, store, key, photoId);

  if (req.method === "GET") {
    const entry = await store.getWithMetadata(key, { type: "text" });
    if (entry === null) return reply({ error: "not_found" }, 404);
    // Netlify's network replaces the ETag header with its own, so the copy's
    // real version travels in x-vault-version as well.
    return new Response(entry.data, {
      headers: { ...noStore, "content-type": "application/json", etag: entry.etag ?? "", "x-vault-version": entry.etag ?? "" },
    });
  }

  if (req.method === "PUT") {
    const body = await req.text();
    if (body.length > MAX_BYTES) return reply({ error: "too_large" }, 413);
    let parsed: unknown;
    try {
      parsed = JSON.parse(body);
    } catch {
      return reply({ error: "bad_request" }, 400);
    }
    if (!isEnvelope(parsed)) return reply({ error: "bad_request" }, 400);

    // x-vault-version is the version the phone last saw. If-Match is kept for
    // older copies of the app, but Netlify's network can rewrite or drop it.
    const ifMatch = req.headers.get("x-vault-version") || cleanEtag(req.headers.get("if-match"));
    const result = ifMatch
      ? await store.set(key, body, { onlyIfMatch: ifMatch })
      : await store.set(key, body, { onlyIfNew: true });
    if (!result.modified) return reply({ error: "conflict" }, 412);
    return reply({ ok: true }, 200, result.etag ? { etag: result.etag, "x-vault-version": result.etag } : {});
  }

  if (req.method === "DELETE") {
    await store.delete(key);
    const { blobs } = await store.list({ prefix: `${key}/photos/` });
    await Promise.all(blobs.map((b) => store.delete(b.key)));
    return reply({ ok: true });
  }

  return reply({ error: "method_not_allowed" }, 405);
};

export const config: Config = {
  path: ["/api/vault", "/api/vault/photos/:id"],
  method: ["GET", "PUT", "DELETE"],
  // Slow down anyone hammering the endpoint guessing passphrases.
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
