import type { GameSession } from "./GameSession";
import { isGameActive } from "./completeGame";
import { currentRound } from "./currentRound";
import { hasGameStarted } from "./hasGameStarted";
import { isRoundFullyScored } from "./isRoundFullyScored";
import { unscoredPlayers } from "./unscoredPlayers";

export type ResumePoint =
  | { kind: "ended" }
  | { kind: "notStarted" }
  | { kind: "complete"; round: number }
  | { kind: "partial"; round: number; unscoredPlayers: string[] };

/** Where a stored game stands, so the host knows what to do next. Never changes the session. */
export function resumePoint(session: GameSession): ResumePoint {
  if (!isGameActive(session)) return { kind: "ended" };
  if (!hasGameStarted(session)) return { kind: "notStarted" };
  const round = currentRound(session);
  if (isRoundFullyScored(session)) return { kind: "complete", round };
  return { kind: "partial", round, unscoredPlayers: unscoredPlayers(session) };
}
