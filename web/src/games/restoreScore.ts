import type { GameSession } from "./GameSession";
import { isGameActive } from "./completeGame";
import { existingScore } from "./existingScore";
import { recordScore } from "./recordScore";
import { removeScore } from "./removeScore";
import type { ScoreChange } from "./ScoreChange";

/** Reverts a confirmed score. Refuses when the game ended or the slot no longer holds the recorded points. */
export function restoreScore(session: GameSession, change: ScoreChange): GameSession {
  const { player, round, previous, recorded } = change;
  if (!isGameActive(session)) {
    throw new Error(`Game "${session.name}" has ended and cannot be scored.`);
  }
  if (existingScore(session, player, round) !== recorded) {
    throw new Error(`${player}'s round ${round} score is no longer ${recorded}.`);
  }
  if (recorded === null && previous !== null) return recordScore(session, { player, round, points: previous });
  return previous === null ? removeScore(session, { player, round }) : recordScore(session, { player, round, points: previous });
}
