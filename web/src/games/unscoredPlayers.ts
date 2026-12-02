import { existingScore } from "./existingScore";
import type { GameSession } from "./GameSession";

/** Roster players with no score for the session's current round, in roster order. */
export function unscoredPlayers(session: GameSession): string[] {
  return session.roster.filter((player) => existingScore(session, player, session.round) === null);
}
