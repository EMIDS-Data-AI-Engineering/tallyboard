import { describe, expect, it } from "vitest";
import { createGameSession } from "../games/GameSession";
import { createLocalGameSessionStore } from "../games/GameSessionStore";
import { PersistenceError } from "../persistence/persistenceError";
import { gameKeysIn, gamesNumbered, localStoreWith, storedRetentionOver } from "../../tests/support/savedGameLimit";

const useCaseModule = "./saveNewGame";
const NEW_ID = "game-new";
const OLDEST_KEY = "tallyboard.game:game-1";
const NEW_KEY = `tallyboard.game:${NEW_ID}`;

const newSession = () => createGameSession({ id: NEW_ID, name: "Sixth", clock: () => new Date(2026, 5, 1) });

async function setup(storedCount: number) {
  const local = localStoreWith(gamesNumbered(storedCount));
  const { retention } = await storedRetentionOver(local);
  return { local, retention, store: createLocalGameSessionStore(local) };
}

describe("saveNewGame", () => {
  it("saves the new game before removing the oldest", async () => {
    const { saveNewGame } = await import(/* @vite-ignore */ useCaseModule);
    const { local, retention, store } = await setup(5);

    saveNewGame({ session: newSession(), overwrite: retention.findGameToOverwrite(), store, retention });

    expect(gameKeysIn(local)).toHaveLength(5);
    expect(gameKeysIn(local)).toContain(NEW_KEY);
    expect(gameKeysIn(local)).not.toContain(OLDEST_KEY);
  });

  it("keeps the oldest game when saving the new game fails", async () => {
    const { saveNewGame } = await import(/* @vite-ignore */ useCaseModule);
    const { local, retention } = await setup(5);
    const failingStore = {
      save: () => {
        throw new PersistenceError("local-write-failed", "storage is full");
      },
      find: () => null,
    };

    expect(() => saveNewGame({ session: newSession(), overwrite: retention.findGameToOverwrite(), store: failingStore, retention })).toThrow(PersistenceError);
    expect(gameKeysIn(local)).toHaveLength(5);
    expect(gameKeysIn(local)).toContain(OLDEST_KEY);
  });

  it("removes nothing when there is no game to overwrite", async () => {
    const { saveNewGame } = await import(/* @vite-ignore */ useCaseModule);
    const { local, retention, store } = await setup(4);

    saveNewGame({ session: newSession(), overwrite: null, store, retention });

    expect(gameKeysIn(local)).toHaveLength(5);
    expect(gameKeysIn(local)).toContain(OLDEST_KEY);
  });
});
