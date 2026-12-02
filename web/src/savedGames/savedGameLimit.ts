import type { SavedGameRow } from "./SavedGameCatalog";

export const SAVED_GAME_LIMIT = 5;

/** Rows are newest first (see sortNewestFirst), so the oldest game, unreadable ones included, is last. */
export function oldestSavedGame(rows: readonly SavedGameRow[]): SavedGameRow | null {
  return rows.at(-1) ?? null;
}

export function isAtSavedGameLimit(rows: readonly SavedGameRow[]): boolean {
  return rows.length >= SAVED_GAME_LIMIT;
}

export function visibleSavedGames(rows: readonly SavedGameRow[]): SavedGameRow[] {
  return rows.slice(0, SAVED_GAME_LIMIT);
}

export function gamesBeyondSavedGameLimit(rows: readonly SavedGameRow[]): SavedGameRow[] {
  return rows.slice(SAVED_GAME_LIMIT);
}
