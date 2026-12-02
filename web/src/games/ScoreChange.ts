/** How long a confirmed score can be undone. */
export const UNDO_WINDOW_MS = 10_000;

/** A confirmed score: the points now recorded and the points they replaced (null for a first entry). */
export interface ScoreChange {
  readonly player: string;
  readonly round: number;
  readonly previous: number | null;
  readonly recorded: number;
  /** ISO time the score was confirmed. */
  readonly confirmedAt: string;
}

/** Milliseconds left to undo the change at the given time; never negative. */
export function remainingUndoTime(change: ScoreChange, now: Date): number {
  const elapsed = now.getTime() - new Date(change.confirmedAt).getTime();
  return Math.min(UNDO_WINDOW_MS, Math.max(0, UNDO_WINDOW_MS - elapsed));
}

/** Guards untrusted state (for example router history) before it is treated as a ScoreChange. */
export function isScoreChange(value: unknown): value is ScoreChange {
  if (typeof value !== "object" || value === null) return false;
  const change = value as Record<string, unknown>;
  return (
    typeof change.player === "string" &&
    typeof change.round === "number" &&
    (change.previous === null || typeof change.previous === "number") &&
    typeof change.recorded === "number" &&
    typeof change.confirmedAt === "string"
  );
}
