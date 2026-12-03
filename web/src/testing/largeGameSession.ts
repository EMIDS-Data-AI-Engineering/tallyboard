import type { GameSession, ScoreEntry } from "../games/GameSession";

const PLAYER_COUNT = 12;
const FULLY_SCORED_ROUNDS = 19;
const OPEN_ROUND = FULLY_SCORED_ROUNDS + 1;
const GAME_ID = "game-1";
const CREATED_AT = "2026-01-01T00:00:00.000Z";

const playerName = (position: number) => `Player ${String(position).padStart(2, "0")}`;

function scoresForRound(round: number, positions: readonly number[]): ScoreEntry[] {
  return positions.map((position) => ({ player: playerName(position), round, points: position }));
}

/** A 12-player game with 19 fully scored rounds; round 20 is open and only the last player has scored in it. Each player scores their own position number every round. */
export function buildLargeGameSession(): GameSession {
  const positions = Array.from({ length: PLAYER_COUNT }, (_, index) => index + 1);
  const scoredRounds = Array.from({ length: FULLY_SCORED_ROUNDS }, (_, index) => scoresForRound(index + 1, positions));
  return {
    id: GAME_ID,
    name: "Large Game Night",
    createdAt: CREATED_AT,
    roster: positions.map(playerName),
    scores: [...scoredRounds.flat(), ...scoresForRound(OPEN_ROUND, [PLAYER_COUNT])],
    completedAt: null,
    round: OPEN_ROUND,
  };
}
