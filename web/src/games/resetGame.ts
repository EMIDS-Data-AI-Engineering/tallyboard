import { FIRST_ROUND, type GameSession } from "./GameSession";
import { isGameActive } from "./completeGame";

/** Clears every score and returns an active game to its first round; the players stay. */
export function resetGame(session: GameSession): GameSession {
  if (!isGameActive(session)) {
    throw new Error(`Game "${session.name}" has already ended.`);
  }
  return { ...session, scores: [], round: FIRST_ROUND };
}
