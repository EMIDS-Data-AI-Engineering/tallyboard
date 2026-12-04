import { screen } from "@testing-library/react";
import type { GameSession } from "../../src/games/GameSession";
import type { RemoteRecordStore } from "../../src/persistence/ports";
import { openWithAutoSave } from "./autoSaveScreens";
import type { createScriptedRemote } from "./failingStores";

// Modules the story adds are loaded at call time so a missing module fails the calling test only.
const sessionBuilderModule = "../../src/testing/largeGameSession";
const budgetModule = "../../src/testing/performanceBudget";

interface LargeGameSessionModule {
  /** A 12-player game ("Player 01".."Player 12") with 19 fully scored rounds; round 20 is open and only Player 12 has scored in it. */
  buildLargeGameSession(): GameSession;
}

interface PerformanceBudgetModule {
  SCOREBOARD_UPDATE_BUDGET_MS: number;
  FRAME_BUDGET_MS: number;
  TIMING_RUNS: number;
  medianDurationMs(durationsMs: readonly number[]): number;
}

export const loadLargeGameSession = async () => ((await import(/* @vite-ignore */ sessionBuilderModule)) as LargeGameSessionModule).buildLargeGameSession();
export const loadPerformanceBudget = async () => (await import(/* @vite-ignore */ budgetModule)) as PerformanceBudgetModule;

/** The round that is open in the large game: 19 are fully scored. */
export const OPEN_ROUND = 20;
export const FIRST_PLAYER = "Player 01";
export const LAST_PLAYER = "Player 12";
/** Each player scores their own number every round, so Player 01 has 19 after round 19. */
export const FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY = 19;
export const LAST_PLAYER_TOTAL_WITH_ROUND_TWENTY = 12 * 20;
export const LAST_PLAYER_TOTAL_WITHOUT_ROUND_TWENTY = 12 * 19;

/** A backend that is reachable but never answers a PUT or a GET, like a stalled connection. */
export function createStalledBackend() {
  const calls = { puts: 0, gets: 0 };
  const never = () => new Promise<never>(() => undefined);
  const remote: RemoteRecordStore = {
    put: () => (calls.puts++, never()),
    get: () => (calls.gets++, never()),
  };
  return { remote, calls };
}

export async function openLargeGame(path: string, backend = createStalledBackend()) {
  const session = await loadLargeGameSession();
  const view = await openWithAutoSave(path, { seed: [session as never], backend: backend as unknown as ReturnType<typeof createScriptedRemote> });
  return { ...view, stalled: backend };
}

export { totalCell as totalLink } from "./scoreTable";

export function loadingIndicators() {
  return [
    ...screen.queryAllByRole("progressbar"),
    ...Array.from(document.querySelectorAll("[aria-busy=true]")),
    ...screen.queryAllByText(/loading/i),
  ];
}
