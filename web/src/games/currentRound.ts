import type { GameSession } from "./GameSession";

const FIRST_ROUND = 1;

/** The round being scored: the first, or the highest round that already has a score. Rounds never advance on their own. */
export function currentRound({ scores }: Pick<GameSession, "scores">): number {
  return scores.reduce((highest, entry) => Math.max(highest, entry.round), FIRST_ROUND);
}
