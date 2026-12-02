import type { LocalStore, RemoteRecordStore } from "../../src/persistence/ports";
import { createInMemoryLocalStore } from "./inMemoryLocalStore";

// Modules are loaded at call time so a missing module fails the calling test only.
const serviceModule = "../../src/persistence/persistenceService";
const ledgerModule = "../../src/persistence/localPendingSyncLedger";

export const PENDING_LEDGER_KEY = "tallyboard.sync.pending";
export const GAME_KEY = "tallyboard.game:g1";

export async function buildService<Local extends LocalStore = ReturnType<typeof createInMemoryLocalStore>>(remote: RemoteRecordStore, suppliedLocal?: Local) {
  const local = (suppliedLocal ?? createInMemoryLocalStore()) as Local;
  const { createPersistenceService } = await import(/* @vite-ignore */ serviceModule);
  const { createLocalPendingSyncLedger } = await import(/* @vite-ignore */ ledgerModule);
  const service = createPersistenceService({ local, remote, ledger: createLocalPendingSyncLedger(local) });
  return { service, local };
}

export const pendingKeys = (local: LocalStore): unknown[] => (local.read(PENDING_LEDGER_KEY) as unknown[] | null) ?? [];

export async function rejectionOf(promise: Promise<unknown>): Promise<{ kind?: string; localValueKept?: boolean } | undefined> {
  try {
    await promise;
  } catch (error) {
    return error as { kind?: string; localValueKept?: boolean };
  }
  return undefined;
}

const storeModule = "../../src/persistence/autoSavingGameSessionStore";
const boardModule = "../../src/games/saveStatusBoard";

/** The auto-saving game store over a scripted backend, with the board its statuses land on. */
export async function buildAutoSavingStore(remote: RemoteRecordStore, local: LocalStore = createInMemoryLocalStore()) {
  const { service } = await buildService(remote, local);
  const { createSaveStatusBoard } = await import(/* @vite-ignore */ boardModule);
  const { createAutoSavingGameSessionStore } = await import(/* @vite-ignore */ storeModule);
  const { fixedClock } = await import("./failingStores");
  const board = createSaveStatusBoard();
  const store = createAutoSavingGameSessionStore({ persistence: service, board, clock: fixedClock });
  return { store, board, local, service };
}
