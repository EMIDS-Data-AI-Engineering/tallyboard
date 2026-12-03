import { sessionWith, type SeedScore } from "./scoreEntryScreen";

export const NOON_JAN_5 = "2026-01-05T12:00:00.000Z";
export const NOON_JAN_6 = "2026-01-06T12:00:00.000Z";
export const NOON_JAN_7 = "2026-01-07T12:00:00.000Z";

export const TWO_ROUNDS_OF_SCORES: SeedScore[] = [
  { player: "Sofia", round: 1, points: 5 },
  { player: "Jane Doe", round: 2, points: 3 },
];

interface SavedGameOptions {
  id: string;
  name: string;
  createdAt?: string;
  scores?: SeedScore[];
  completedAt?: string | null;
  round?: number;
}

/** A stored game with a two-player roster, dated at noon UTC so its local date is the same in every time zone. */
export function savedGame({ id, name, createdAt = NOON_JAN_5, scores = TWO_ROUNDS_OF_SCORES, completedAt = null, round }: SavedGameOptions) {
  return { ...sessionWith(scores, completedAt, round), id, name, createdAt };
}

export const COMPLETED_AT = "2026-01-08T10:00:00.000Z";

/** A finished game: the same two-player roster, with completedAt set. */
export function completedGame(options: SavedGameOptions) {
  return savedGame({ completedAt: COMPLETED_AT, ...options });
}
