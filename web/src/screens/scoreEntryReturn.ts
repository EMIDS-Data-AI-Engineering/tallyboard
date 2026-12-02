import type { ScoreChange } from "../games/ScoreChange";
import { roundSummaryPath, scoreboardPath, SUMMARY_RETURN } from "../routes/routePaths";

export interface ReturnTarget {
  to: string;
  state: ScoreChange | undefined;
}

/** Back to the Round Summary only for exactly return=summary; otherwise the Scoreboard carrying the change for undo. */
export function scoreEntryReturn(returnParam: string | null, gameId: string, round: number, change?: ScoreChange): ReturnTarget {
  if (returnParam === SUMMARY_RETURN) return { to: roundSummaryPath(gameId, round), state: undefined };
  return { to: scoreboardPath(gameId), state: change };
}
