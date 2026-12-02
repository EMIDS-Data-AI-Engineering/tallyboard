import { FIRST_ROUND, type GameSession } from "./GameSession";

/** A game has started once it has moved past round 1 or holds a score. */
export function hasGameStarted({ round, scores }: Pick<GameSession, "round" | "scores">): boolean {
  return round > FIRST_ROUND || scores.length > 0;
}
