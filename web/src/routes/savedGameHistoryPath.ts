import type { ReadableSavedGame } from "../savedGames/SavedGameCatalog";
import { gameHistoryDetailPath } from "./routePaths";

/** Where View History goes: the read-only Game History Detail, whether the game ended or is in progress. */
export function savedGameHistoryPath({ id }: Pick<ReadableSavedGame, "id">): string {
  return gameHistoryDetailPath(id);
}
