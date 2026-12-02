import { existingScore } from "./existingScore";
import type { GameSession } from "./GameSession";
import { roundsPlayed } from "./roundsPlayed";

export interface RoundSummaryRow {
  player: string;
  /** Points in the viewed round, or null when the player has none there. */
  points: number | null;
  /** Points in rounds 1..viewed round, null where the player has none. */
  perRound: (number | null)[];
  /** Cumulative total through the viewed round only. */
  total: number;
}

const sumScored = (perRound: (number | null)[]): number => perRound.reduce<number>((sum, points) => sum + (points ?? 0), 0);

/** One row per roster player, in roster order, counting rounds 1..round. */
export function roundSummary(session: GameSession, round: number): RoundSummaryRow[] {
  return session.roster.map((player) => {
    const perRound = roundsPlayed({ round }).map((each) => existingScore(session, player, each));
    return { player, points: perRound[round - 1], perRound, total: sumScored(perRound) };
  });
}
