import type { LocalStore, PendingSyncLedger } from "./ports";

export const PENDING_SYNC_KEY = "tallyboard.sync.pending";

/** Keeps the pending keys as a JSON array in local storage, so they survive a reload. */
export function createLocalPendingSyncLedger(local: LocalStore): PendingSyncLedger {
  const keys = (): string[] => readPendingKeys(local);
  return {
    keys,
    add(key) {
      const pending = keys();
      if (!pending.includes(key)) local.write(PENDING_SYNC_KEY, [...pending, key]);
    },
    remove(key) {
      const pending = keys();
      if (pending.includes(key)) local.write(PENDING_SYNC_KEY, pending.filter((entry) => entry !== key));
    },
  };
}

function readPendingKeys(local: LocalStore): string[] {
  try {
    const stored = local.read(PENDING_SYNC_KEY);
    return Array.isArray(stored) ? stored.filter((entry): entry is string => typeof entry === "string") : [];
  } catch {
    return [];
  }
}
