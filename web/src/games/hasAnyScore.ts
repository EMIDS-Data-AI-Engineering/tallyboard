import type { GameSession } from "./GameSession";

/** True once at least one score exists, whatever round the game is in. */
export function hasAnyScore({ scores }: Pick<GameSession, "scores" | "round">): boolean {
  return scores.length > 0;
}
