import { FIRST_ROUND, type GameSession } from "./GameSession";

/** The rounds 1..current, in order. */
export function roundsPlayed({ round }: Pick<GameSession, "round">): number[] {
  return Array.from({ length: round - FIRST_ROUND + 1 }, (_, index) => FIRST_ROUND + index);
}
