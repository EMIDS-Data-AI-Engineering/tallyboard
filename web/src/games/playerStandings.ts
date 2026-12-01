import type { GameSession } from "./GameSession";

export interface PlayerStanding {
  player: string;
  total: number;
}

function totalPointsFor(player: string, scores: GameSession["scores"]): number {
  return scores.filter((entry) => entry.player === player).reduce((sum, entry) => sum + entry.points, 0);
}

/** Each roster player's cumulative total, in roster order; entries for anyone else are ignored. */
export function playerStandings({ roster, scores }: Pick<GameSession, "roster" | "scores">): PlayerStanding[] {
  return roster.map((player) => ({ player, total: totalPointsFor(player, scores) }));
}
