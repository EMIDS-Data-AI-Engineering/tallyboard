import type { GameSession } from "./GameSession";
import { isGameActive } from "./completeGame";
import { existingScore } from "./existingScore";
import { isSameSlot, type ScoreSlot } from "./isSameSlot";

/** Removes a player's score for a round. Returns a new session. */
export function removeScore(session: GameSession, slot: ScoreSlot): GameSession {
  if (!isGameActive(session)) {
    throw new Error(`Game "${session.name}" has ended and cannot be scored.`);
  }
  if (existingScore(session, slot.player, slot.round) === null) {
    throw new Error(`${slot.player} has no score for round ${slot.round}.`);
  }
  return { ...session, scores: session.scores.filter((entry) => !isSameSlot(entry, slot)) };
}
