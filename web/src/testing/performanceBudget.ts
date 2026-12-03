export const SCOREBOARD_UPDATE_BUDGET_MS = 200;
export const FRAME_BUDGET_MS = 16;
export const TIMING_RUNS = 5;

export function medianDurationMs(durationsMs: readonly number[]): number {
  const sorted = [...durationsMs].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
