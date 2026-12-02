import type { RoundSummaryRow } from "./roundSummary";

export interface RankedRow extends RoundSummaryRow {
  /** Competition rank: tied players share a rank and the next rank is skipped. */
  rank: number;
}

export interface RankedStandings {
  rows: RankedRow[];
  /** False when no player has any score, so a leader would mean nothing. */
  anyScoreEntered: boolean;
}

const FIRST_RANK = 1;

const hasScore = (row: RoundSummaryRow): boolean => row.perRound.some((points) => points !== null);

function withCompetitionRanks(sorted: RoundSummaryRow[]): RankedRow[] {
  return sorted.map((row) => {
    const firstWithSameTotal = sorted.findIndex((other) => other.total === row.total);
    return { ...row, rank: firstWithSameTotal + FIRST_RANK };
  });
}

/** Players by total, highest first; ties keep roster order (the sort is stable). */
export function rankedStandings(rows: RoundSummaryRow[]): RankedStandings {
  const sorted = [...rows].sort((left, right) => right.total - left.total);
  return { rows: withCompetitionRanks(sorted), anyScoreEntered: rows.some(hasScore) };
}
