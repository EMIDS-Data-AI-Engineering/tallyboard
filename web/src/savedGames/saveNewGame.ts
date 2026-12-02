import type { GameSession } from "../games/GameSession";
import type { GameSessionStore } from "../games/GameSessionStore";
import type { SavedGameRow } from "./SavedGameCatalog";
import type { SavedGameRetention } from "./SavedGameRetention";

interface SaveNewGameRequest {
  session: GameSession;
  overwrite: SavedGameRow | null;
  store: GameSessionStore;
  retention: SavedGameRetention;
}

/**
 * Saves first and removes second, so a failed save never loses the game it would have replaced.
 * A failed save throws; a failed removal leaves the saved game in place and is returned for the caller to report.
 */
export function saveNewGame({ session, overwrite, store, retention }: SaveNewGameRequest): { removalError: unknown } {
  store.save(session);
  return { removalError: overwrite === null ? null : attemptRemoval(retention, overwrite) };
}

function attemptRemoval(retention: SavedGameRetention, overwrite: SavedGameRow): unknown {
  try {
    retention.removeSavedGame(overwrite.id);
    return null;
  } catch (error) {
    return error;
  }
}
