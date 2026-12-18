import { createHash } from "node:crypto";

/** Order-independent fingerprint of a user's favorites (cache key for summaries). */
export function favoritesHash(keys: string[]): string {
  return createHash("sha256").update([...new Set(keys)].sort().join("|")).digest("hex").slice(0, 32);
}
