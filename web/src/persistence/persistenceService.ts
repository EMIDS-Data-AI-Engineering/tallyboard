import { PersistenceError } from "./persistenceError";
import type { LocalStore, PendingSyncLedger, RemoteRecordStore } from "./ports";

export interface PersistenceServiceDependencies {
  local: LocalStore;
  remote: RemoteRecordStore;
  /** Remembers unacknowledged keys; defaults to a ledger that lasts only as long as this service. */
  ledger?: PendingSyncLedger;
}

/** What retryPending reports for each key it tried. */
export type SyncOutcome = { key: string; ok: true } | { key: string; ok: false; error: PersistenceError };

/** What load always resolves: check `ok` before using `value`. On failure `value` is the caller's fallback,
 *  or the backend value that was restored but could not be written back to localStorage. */
export type LoadResult<T> = { ok: true; value: T | null } | LoadFailure<T>;

export interface LoadFailure<T> {
  ok: false;
  value: T | null;
  error: PersistenceError;
}

export interface PersistenceService {
  save(key: string, value: unknown): Promise<void>;
  load<T = unknown>(key: string, fallback?: T | null): Promise<LoadResult<T>>;
  /** Synchronous local write; throws PersistenceError("local-write-failed"). */
  writeLocal(key: string, value: unknown): void;
  /** Synchronous local read; null when the key is absent. */
  readLocal(key: string): unknown | null;
  /** Sends the current local copy to the backend, one request per key at a time. Rejects with sync-failed or sync-unconfigured. */
  sync(key: string): Promise<void>;
  /** Syncs every key the ledger still lists. Never rejects. */
  retryPending(): Promise<SyncOutcome[]>;
  /** Returns a valid local copy without reading the backend; otherwise restores a usable backend copy into local storage. */
  recover<T>(key: string, accept: (value: unknown) => T): Promise<LoadResult<T>>;
}

function createMemoryLedger(): PendingSyncLedger {
  const pending = new Set<string>();
  return { keys: () => [...pending], add: (key) => void pending.add(key), remove: (key) => void pending.delete(key) };
}

const sameValue = (first: unknown, second: unknown) => JSON.stringify(first) === JSON.stringify(second);

export function createPersistenceService({ local, remote, ledger = createMemoryLedger() }: PersistenceServiceDependencies): PersistenceService {
  const inFlight = new Map<string, Promise<void>>();
  const changedWhileSending = new Set<string>();

  function trackPending(key: string): void {
    try {
      ledger.add(key);
    } catch {
      // A full storage must not stop the sync itself; the sync outcome is still reported.
    }
  }

  function clearPending(key: string): void {
    try {
      ledger.remove(key);
    } catch {
      // The key stays listed and is simply retried.
    }
  }

  async function sendCurrent(key: string): Promise<unknown> {
    const current = local.read(key);
    if (current !== null) await syncToBackend(key, current);
    return current;
  }

  async function flush(key: string): Promise<void> {
    let sent = await sendCurrent(key);
    while (changedWhileSending.delete(key) && !sameValue(local.read(key), sent)) sent = await sendCurrent(key);
    if (sent === null || sameValue(local.read(key), sent)) clearPending(key);
  }

  function sync(key: string): Promise<void> {
    try {
      assertKeyAcceptedByBackend(key);
    } catch (error) {
      return Promise.reject(error);
    }
    trackPending(key);
    const running = inFlight.get(key);
    if (running) {
      changedWhileSending.add(key);
      return running;
    }
    const flight = flush(key).finally(() => {
      inFlight.delete(key);
      changedWhileSending.delete(key);
    });
    inFlight.set(key, flight);
    return flight;
  }

  async function retryPending(): Promise<SyncOutcome[]> {
    const keys = ledger.keys();
    const settled = await Promise.allSettled(keys.map((key) => sync(key)));
    return settled.map((result, index) => outcomeOf(keys[index], result));
  }

  async function syncToBackend(key: string, value: unknown): Promise<void> {
    try {
      await remote.put(key, value);
    } catch (error) {
      throw asSyncFailure(error);
    }
  }

  async function fetchFromBackend(key: string): Promise<unknown | null> {
    try {
      return await remote.get(key);
    } catch (error) {
      throw asBackendReadFailure(error);
    }
  }

  async function restoreFromBackend<T>(key: string, fallback: T | null): Promise<LoadResult<T>> {
    let restored: unknown | null;
    try {
      restored = await fetchFromBackend(key);
    } catch (error) {
      return failure(fallback, error as PersistenceError);
    }
    if (restored === null) return success(fallback);
    try {
      local.write(key, restored);
    } catch (error) {
      return failure(restored as T, asPersistenceError(error));
    }
    return success(restored as T);
  }

  async function loadFromLocalOrBackend<T>(key: string, fallback: T | null): Promise<LoadResult<T>> {
    assertKeyAcceptedByBackend(key);
    const localValue = local.read(key);
    return localValue !== null ? success(localValue as T) : restoreFromBackend(key, fallback);
  }

  async function recover<T>(key: string, accept: (value: unknown) => T): Promise<LoadResult<T>> {
    assertKeyAcceptedByBackend(key);
    const own = acceptedLocalCopy(key, accept);
    if (own !== null) return success(own.value);
    return restoreUsableBackendCopy(key, accept);
  }

  function acceptedLocalCopy<T>(key: string, accept: (value: unknown) => T): { value: T } | null {
    try {
      const stored = local.read(key);
      return stored === null ? null : { value: accept(stored) };
    } catch {
      return null;
    }
  }

  async function restoreUsableBackendCopy<T>(key: string, accept: (value: unknown) => T): Promise<LoadResult<T>> {
    let body: unknown;
    try {
      body = await fetchFromBackend(key);
    } catch (error) {
      return failure(null, error as PersistenceError);
    }
    const usable = acceptedBackendCopy(body, accept);
    if (usable === null) return success(null);
    try {
      local.write(key, usable.value);
    } catch (error) {
      return failure(usable.value, asPersistenceError(error));
    }
    return success(usable.value);
  }

  return {
    sync,
    retryPending,
    recover,
    readLocal(key) {
      try {
        return local.read(key);
      } catch (error) {
        throw asPersistenceError(error);
      }
    },
    writeLocal(key, value) {
      assertKeyAcceptedByBackend(key);
      assertValueIsStorable(value);
      local.write(key, value);
    },

    async save(key, value) {
      assertKeyAcceptedByBackend(key);
      assertValueIsStorable(value);
      local.write(key, value);
      await syncToBackend(key, value);
    },

    async load<T>(key: string, fallback: T | null = null): Promise<LoadResult<T>> {
      try {
        return await loadFromLocalOrBackend(key, fallback);
      } catch (error) {
        return failure(fallback, asPersistenceError(error));
      }
    },
  };
}

const BACKEND_KEY_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;

function assertKeyAcceptedByBackend(key: string): void {
  if (!BACKEND_KEY_PATTERN.test(key)) {
    throw new PersistenceError("invalid-key", "Keys must be 1-128 characters from A-Z a-z 0-9 . _ : -");
  }
}

function assertValueIsStorable(value: unknown): void {
  if (value === undefined || value === null) {
    throw new PersistenceError("invalid-value", "undefined and null cannot be stored; null is the value load reports for a missing key.");
  }
}

function success<T>(value: T | null): LoadResult<T> {
  return { ok: true, value };
}

function failure<T>(value: T | null, error: PersistenceError): LoadFailure<T> {
  return { ok: false, value, error };
}

function asPersistenceError(error: unknown): PersistenceError {
  if (error instanceof PersistenceError) return error;
  return new PersistenceError("local-read-failed", "Could not read the key.", false);
}

function asSyncFailure(error: unknown): PersistenceError {
  if (error instanceof PersistenceError) {
    return new PersistenceError(error.kind, error.message, true);
  }
  return new PersistenceError("sync-failed", "Saved locally, but syncing to the backend failed.", true);
}

function asBackendReadFailure(error: unknown): PersistenceError {
  if (error instanceof PersistenceError) return error;
  return new PersistenceError("sync-failed", "Could not read the key from the backend.", false);
}

function acceptedBackendCopy<T>(body: unknown, accept: (value: unknown) => T): { value: T } | null {
  if (body === null || body === undefined) return null;
  try {
    return { value: accept(body) };
  } catch {
    return null;
  }
}

function outcomeOf(key: string, result: PromiseSettledResult<void>): SyncOutcome {
  return result.status === "fulfilled" ? { key, ok: true } : { key, ok: false, error: asSyncFailure(result.reason) };
}
