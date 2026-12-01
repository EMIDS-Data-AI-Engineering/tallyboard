import type { ScoreEntry } from "./GameSession";

export type ScoreSlot = Pick<ScoreEntry, "player" | "round">;

/** True when both refer to the same player in the same round. */
export function isSameSlot(first: ScoreSlot, second: ScoreSlot): boolean {
  return first.player === second.player && first.round === second.round;
}
