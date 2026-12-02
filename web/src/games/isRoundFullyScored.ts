import type { GameSession } from "./GameSession";
import { unscoredPlayers } from "./unscoredPlayers";

/** True when every roster player has a score for the current round; an empty roster is never fully scored. */
export function isRoundFullyScored(session: GameSession): boolean {
  return session.roster.length > 0 && unscoredPlayers(session).length === 0;
}
