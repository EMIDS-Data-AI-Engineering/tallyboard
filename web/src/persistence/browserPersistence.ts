import { createHttpRecordStore } from "./httpRecordStore";
import { createLocalPendingSyncLedger } from "./localPendingSyncLedger";
import { createLocalStorageStore } from "./localStorageStore";
import { createPersistenceService } from "./persistenceService";
import type { PersistenceService } from "./persistenceService";

export interface BrowserPersistenceEnvironment {
  VITE_SYNC_API_URL?: string;
}

/** Composition for the browser: local storage first, with the backend as a synced copy.
 *  A missing VITE_SYNC_API_URL is not hidden: every sync then fails with `sync-unconfigured`. */
export function createBrowserPersistence(
  environment: BrowserPersistenceEnvironment = import.meta.env as BrowserPersistenceEnvironment,
  storage: Storage = window.localStorage,
): PersistenceService {
  const local = createLocalStorageStore(storage);
  return createPersistenceService({
    local,
    ledger: createLocalPendingSyncLedger(local),
    remote: createHttpRecordStore({
      fetch: (url, init) => window.fetch(url, init),
      baseUrl: environment.VITE_SYNC_API_URL,
    }),
  });
}
