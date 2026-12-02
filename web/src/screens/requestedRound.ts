import { currentRound } from "../games/currentRound";
import { FIRST_ROUND, type GameSession } from "../games/GameSession";
import { ROUND_QUERY_PARAM } from "../routes/routePaths";

/** The round asked for by ?round=: a whole number from 1 to the current round, otherwise the current round. */
export function requestedRound(params: URLSearchParams, session: GameSession): number {
  const raw = params.get(ROUND_QUERY_PARAM) ?? "";
  const round = /^\d+$/.test(raw) ? Number(raw) : NaN;
  return round >= FIRST_ROUND && round <= session.round ? round : currentRound(session);
}
