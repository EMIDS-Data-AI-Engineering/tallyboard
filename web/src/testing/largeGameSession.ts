import type { GameSession, ScoreEntry } from "../games/GameSession";

const PLAYER_COUNT = 12;
const FULLY_SCORED_ROUNDS = 19;
const OPEN_ROUND = FULLY_SCORED_ROUNDS + 1;
const FIXED_CREATED_AT = "2025-01-14T19:00:00.000Z";

const playerName = (number: number) => `Player ${String(number).padStart(2, "0")}`;
const playerNumbers = Array.from({ length: PLAYER_COUNT }, (_, index) => index + 1);

function roundScores(round: number, numbers: readonly number[]): ScoreEntry[] {
  return numbers.map((number) => ({ player: playerName(number), round, points: number }));
}

/** A synthetic 12-player game: rounds 1-19 fully scored, round 20 open with only the last player scored. */
export function buildLargeGameSession(): GameSession {
  const fullRounds = Array.from({ length: FULLY_SCORED_ROUNDS }, (_, index) => roundScores(index + 1, playerNumbers));
  return {
    id: "game-1",
    name: "Large game night",
    createdAt: FIXED_CREATED_AT,
    roster: playerNumbers.map(playerName),
    scores: [...fullRounds.flat(), ...roundScores(OPEN_ROUND, [PLAYER_COUNT])],
    completedAt: null,
    round: OPEN_ROUND,
  };
}
