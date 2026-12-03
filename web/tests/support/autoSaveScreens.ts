import type { LocalStore } from "../../src/persistence/ports";
import { createScriptedRemote, fixedClock } from "./failingStores";
import { createInMemoryLocalStore } from "./inMemoryLocalStore";
import { renderAt } from "./routing";
import { buildAutoSavingStore } from "./syncFixture";

// Modules are loaded at call time so a missing module fails the calling test only.
const backupModule = "../../src/persistence/syncedGameBackup";
const catalogModule = "../../src/savedGames/storedSavedGameCatalog";

export interface AutoSaveOptions {
  /** Sessions already in local storage, as after an earlier visit. */
  seed?: Array<{ id: string; [field: string]: unknown }>;
  /** Raw stored text by key, for corrupt entries. */
  raw?: Record<string, string>;
  backend?: ReturnType<typeof createScriptedRemote>;
  /** Wraps the seeded local store, for example to make writes fail. */
  wrapLocal?: (local: LocalStore) => LocalStore;
  prepareBoard?: (board: { record(id: string, status: unknown): void }) => void;
}

/** Renders a route wired like the app: auto-saving store, status board, backup and stored catalog over one local store. */
export async function openWithAutoSave(path: string, { seed = [], raw = {}, backend = createScriptedRemote(), wrapLocal = (local) => local, prepareBoard }: AutoSaveOptions = {}) {
  const seeded = createInMemoryLocalStore();
  seed.forEach((session) => seeded.write(`tallyboard.game:${session.id}`, session));
  Object.entries(raw).forEach(([key, text]) => seeded.backing.set(key, text));
  const local = wrapLocal(seeded);
  const { store, board, service } = await buildAutoSavingStore(backend.remote, local);
  const { createSyncedGameBackup } = await import(/* @vite-ignore */ backupModule);
  const { createStoredSavedGameCatalog } = await import(/* @vite-ignore */ catalogModule);
  prepareBoard?.(board);
  const backup = createSyncedGameBackup({ persistence: service, board, clock: fixedClock });
  const catalog = createStoredSavedGameCatalog(local);
  const view = await renderAt(path, [], { sessionStore: store, saveStatus: board, backup, catalog });
  return { ...view, local: seeded, board, backend };
}

