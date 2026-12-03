import type { ReadableSavedGame, SavedGameRow } from "./SavedGameCatalog";
import { SAVED_GAME_LIMIT } from "./savedGameLimit";

const isCompleted = (row: SavedGameRow): row is ReadableSavedGame => row.readable && !row.active;

const newestFirst = (first: ReadableSavedGame, second: ReadableSavedGame): number => second.createdAt.localeCompare(first.createdAt);

/** The newest completed, readable games; in-progress and unreadable ones never take a slot. */
export function completedGameHistory(rows: readonly SavedGameRow[]): ReadableSavedGame[] {
  return rows.filter(isCompleted).sort(newestFirst).slice(0, SAVED_GAME_LIMIT);
}
