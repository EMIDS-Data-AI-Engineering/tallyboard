import { SAMPLE_GAME_ID } from "./routing";
import { openGameAt, type SeedScore } from "./scoreEntryScreen";

export const roundSummaryUrl = (round: number) => `/games/${SAMPLE_GAME_ID}/rounds/${round}`;

export const ROUND_ONE_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];

/** Round 2 is the current round and both players have scored it. */
export const TWO_ROUNDS_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Jane Doe", round: 1, points: 4 },
  { player: "Sofia", round: 2, points: 5 },
  { player: "Jane Doe", round: 2, points: 7 },
];

export const ONLY_SOFIA_SCORED_IN_ROUND_TWO: SeedScore[] = TWO_ROUNDS_FULLY_SCORED.slice(0, 3);

export function openSummary(round: number, options: Parameters<typeof openGameAt>[1] = {}) {
  return openGameAt(roundSummaryUrl(round), options);
}
