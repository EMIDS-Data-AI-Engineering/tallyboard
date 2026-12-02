import { gameKey } from "../games/GameSessionStore";
import type { PendingSyncLedger, RemovableLocalStore } from "../persistence/ports";
import { gamesBeyondSavedGameLimit } from "./savedGameLimit";
import { gameToOverwriteIn, type SavedGameRetention } from "./SavedGameRetention";
import { createStoredSavedGameCatalog } from "./storedSavedGameCatalog";

/** Retention over local storage; removing a game also drops it from the pending-sync ledger so it is not retried. */
export function createStoredSavedGameRetention(local: RemovableLocalStore, ledger: PendingSyncLedger): SavedGameRetention {
  const catalog = createStoredSavedGameCatalog(local);
  return {
    findGameToOverwrite: () => gameToOverwriteIn(catalog.listSavedGames()),
    listGamesBeyondLimit: () => gamesBeyondSavedGameLimit(catalog.listSavedGames()),
    removeSavedGame(id) {
      local.remove(gameKey(id));
      ledger.remove(gameKey(id));
    },
  };
}
