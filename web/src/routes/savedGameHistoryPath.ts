import type { ReadableSavedGame } from "../savedGames/SavedGameCatalog";
import { gameSummaryPath, roundSummaryPath } from "./routePaths";

/** Where View History goes: the Game Summary of an ended game, else the Round Summary of the current round. */
export function savedGameHistoryPath({ id, active, round }: Pick<ReadableSavedGame, "id" | "active" | "round">): string {
  return active ? roundSummaryPath(id, round) : gameSummaryPath(id);
}
