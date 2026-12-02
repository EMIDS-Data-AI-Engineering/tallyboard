import { FIRST_ROUND, type GameSession } from "../games/GameSession";

/** The round in the URL: a whole number from 1 to the rounds played, otherwise null. */
export function summaryRound(param: string | undefined, session: Pick<GameSession, "round">): number | null {
  if (param === undefined || !/^\d+$/.test(param)) return null;
  const round = Number(param);
  return round >= FIRST_ROUND && round <= session.round ? round : null;
}
