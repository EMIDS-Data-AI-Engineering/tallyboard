import type { GameSession } from "./GameSession";
import { isSameSlot } from "./isSameSlot";

/** The points a player already has for a round, or null when none were entered. */
export function existingScore(session: GameSession, player: string, round: number): number | null {
  const found = session.scores.find((entry) => isSameSlot(entry, { player, round }));
  return found ? found.points : null;
}
