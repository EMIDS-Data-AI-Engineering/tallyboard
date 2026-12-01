import type { GameSession, ScoreEntry } from "./GameSession";
import { isGameActive } from "./completeGame";

function isSameSlot(first: ScoreEntry, second: ScoreEntry): boolean {
  return first.player === second.player && first.round === second.round;
}

/** Sets a player's single score for a round, replacing any earlier one. Returns a new session. */
export function recordScore(session: GameSession, entry: ScoreEntry): GameSession {
  if (!Number.isSafeInteger(entry.points)) {
    throw new Error(`Points must be an integer, got ${entry.points}.`);
  }
  if (!isGameActive(session)) {
    throw new Error(`Game "${session.name}" has ended and cannot be scored.`);
  }
  const others = session.scores.filter((existing) => !isSameSlot(existing, entry));
  return { ...session, scores: [...others, { ...entry }] };
}

export function existingScore(session: GameSession, player: string, round: number): number | null {
  const found = session.scores.find((entry) => entry.player === player && entry.round === round);
  return found ? found.points : null;
}
