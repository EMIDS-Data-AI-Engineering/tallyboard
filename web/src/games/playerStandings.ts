import type { GameSession } from "./GameSession";

export interface PlayerStanding {
  player: string;
  total: number;
}

type ScoredRoster = Pick<GameSession, "roster" | "scores">;

/** Each roster player's cumulative total, in roster order; players with no entries total zero. */
// `scores` defaults to none: sessions stored in memory by earlier code may predate the field.
export function playerStandings({ roster, scores = [] }: ScoredRoster): PlayerStanding[] {
  return roster.map((player) => ({
    player,
    total: scores.filter((entry) => entry.player === player).reduce((sum, entry) => sum + entry.points, 0),
  }));
}
