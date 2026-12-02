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
 * The confirmed game goes first, then any games left beyond the limit, so the count comes back down to five.
 * A failed save throws; a failed removal leaves games in place and is returned for the caller to report.
 */
export function saveNewGame({ session, overwrite, store, retention }: SaveNewGameRequest): { removalError: unknown } {
  store.save(session);
  return { removalError: attemptRemoval(retention, overwrite) };
}

function attemptRemoval(retention: SavedGameRetention, overwrite: SavedGameRow | null): unknown {
  try {
    if (overwrite !== null) retention.removeSavedGame(overwrite.id);
    retention.listGamesBeyondLimit().forEach((excess) => retention.removeSavedGame(excess.id));
    return null;
  } catch (error) {
    return error;
  }
}
