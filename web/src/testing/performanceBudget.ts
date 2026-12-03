/** Longest a Scoreboard total may take to appear after a score is confirmed. */
export const SCOREBOARD_UPDATE_BUDGET_MS = 200;
/** One 60 fps frame: the longest a synchronous write may hold the UI thread. */
export const FRAME_BUDGET_MS = 16;
/** Timing checks take the median of this many runs to ride out a noisy machine. */
export const TIMING_RUNS = 5;

export function medianDurationMs(durationsMs: readonly number[]): number {
  const sorted = [...durationsMs].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
