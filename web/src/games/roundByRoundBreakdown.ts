import { isGameActive } from "./completeGame";
import type { GameSession } from "./GameSession";
import { roundSummary } from "./roundSummary";

export interface BreakdownRound {
  round: number;
  /** Points per player in roster order, null where a player has no score. */
  points: (number | null)[];
}

export interface RoundByRoundBreakdown {
  players: string[];
  rounds: BreakdownRound[];
  /** Cumulative total per player, in roster order. */
  totals: number[];
  completed: boolean;
  anyScoreEntered: boolean;
}

const hasScore = (points: number | null): boolean => points !== null;

/** Every round 1..stored round for every player, in roster order, with each player's total. */
export function roundByRoundBreakdown(session: GameSession): RoundByRoundBreakdown {
  const rows = roundSummary(session, session.round);
  const rounds = Array.from({ length: session.round }, (_, index) => ({
    round: index + 1,
    points: rows.map((row) => row.perRound[index]),
  }));
  return {
    players: rows.map((row) => row.player),
    rounds,
    totals: rows.map((row) => row.total),
    completed: !isGameActive(session),
    anyScoreEntered: rounds.some((each) => each.points.some(hasScore)),
  };
}
