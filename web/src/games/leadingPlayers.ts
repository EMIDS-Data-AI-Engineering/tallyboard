import type { GameSession } from "./GameSession";
import { rankedStandings } from "./rankedStandings";
import { roundSummary } from "./roundSummary";

const FIRST_RANK = 1;

/** Players at rank 1 (ties included); nobody until a score has been entered. */
export function leadingPlayers(session: GameSession): string[] {
  const standings = rankedStandings(roundSummary(session, session.round));
  if (!standings.anyScoreEntered) return [];
  return standings.rows.filter((row) => row.rank === FIRST_RANK).map((row) => row.player);
}
