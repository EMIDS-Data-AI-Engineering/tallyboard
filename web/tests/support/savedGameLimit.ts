import { gameKey } from "../../src/games/GameSessionStore";
import { createInMemoryLocalStore } from "./inMemoryLocalStore";

// Modules are loaded at call time so a missing module fails the calling test only.
const retentionModule = "../../src/savedGames/storedSavedGameRetention";
const ledgerModule = "../../src/persistence/localPendingSyncLedger";

export const FIVE_GAMES = 5;
export const OLDEST_GAME_NAME = "Game 1";

/** The nth synthetic game: a larger n is a later creation date, so Game 1 is always the oldest. */
export function gameNumber(position: number, overrides: Record<string, unknown> = {}) {
  return {
    id: `game-${position}`,
    name: `Game ${position}`,
    createdAt: `2026-01-0${position}T09:00:00.000Z`,
    roster: ["Sofia", "Jane Doe"],
    scores: [],
    completedAt: null,
    round: 1,
    ...overrides,
  };
}

export const gamesNumbered = (count: number) => Array.from({ length: count }, (_unused, index) => gameNumber(index + 1));

export const gameKeysIn = (local: { keys(prefix: string): string[] }) => local.keys("tallyboard.game:").sort();

export function localStoreWith(games: ReadonlyArray<{ id: string }>) {
  const local = createInMemoryLocalStore();
  games.forEach((game) => local.write(gameKey(game.id), game));
  return local;
}

/** The real retention adapter over a local store and the ledger that shares it. */
export async function storedRetentionOver(local: ReturnType<typeof createInMemoryLocalStore>) {
  const { createStoredSavedGameRetention } = await import(/* @vite-ignore */ retentionModule);
  const { createLocalPendingSyncLedger } = await import(/* @vite-ignore */ ledgerModule);
  const ledger = createLocalPendingSyncLedger(local);
  return { retention: createStoredSavedGameRetention(local, ledger), ledger };
}
