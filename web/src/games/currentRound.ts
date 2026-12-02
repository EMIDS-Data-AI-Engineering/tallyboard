import type { GameSession } from "./GameSession";

/** The round being scored. It only changes when the scorekeeper advances it. */
export function currentRound({ round }: Pick<GameSession, "round">): number {
  return round;
}
