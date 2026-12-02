import type { GameSession } from "./GameSession";

/** How many distinct rounds hold at least one score. */
export function roundsScored({ scores }: Pick<GameSession, "scores">): number {
  return new Set(scores.map((entry) => entry.round)).size;
}
