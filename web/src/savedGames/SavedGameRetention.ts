import { inMemorySavedGameCatalog, type SavedGameRow } from "./SavedGameCatalog";
import { gamesBeyondSavedGameLimit, isAtSavedGameLimit, oldestSavedGame } from "./savedGameLimit";

/** Decides which saved game a new one would overwrite, and removes it once the user agrees. */
export interface SavedGameRetention {
  /** The game a new save would overwrite; null while fewer than the limit are stored. Throws when storage cannot be listed. */
  findGameToOverwrite(): SavedGameRow | null;
  /** Games stored beyond the limit, oldest last; they are never listed and are removed on the next save. */
  listGamesBeyondLimit(): SavedGameRow[];
  removeSavedGame(id: string): void;
}

export function gameToOverwriteIn(rows: readonly SavedGameRow[]): SavedGameRow | null {
  return isAtSavedGameLimit(rows) ? oldestSavedGame(rows) : null;
}

export function inMemorySavedGameRetention(games: readonly unknown[]): SavedGameRetention {
  let remaining = [...games];
  const rows = () => inMemorySavedGameCatalog(remaining).listSavedGames();
  return {
    findGameToOverwrite: () => gameToOverwriteIn(rows()),
    listGamesBeyondLimit: () => gamesBeyondSavedGameLimit(rows()),
    removeSavedGame(id) {
      remaining = remaining.filter((game) => (game as { id?: unknown }).id !== id);
    },
  };
}
