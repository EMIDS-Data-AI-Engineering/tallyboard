import { describe, expect, it } from "vitest";
import { createGameSession } from "../games/GameSession";
import { createLocalGameSessionStore } from "../games/GameSessionStore";
import { saveNewGame } from "./saveNewGame";
import { gameKeysIn, gamesNumbered, localStoreWith, storedRetentionOver } from "../../tests/support/savedGameLimit";

const NEW_KEY = "tallyboard.game:game-new";
const SAVED_BEFORE_THE_CAP = 7;
const LIMIT = 5;

const newSession = () => createGameSession({ id: "game-new", name: "Newest", clock: () => new Date(2026, 5, 1) });

async function setup(storedCount: number) {
  const local = localStoreWith(gamesNumbered(storedCount));
  const { retention } = await storedRetentionOver(local);
  return { local, retention, store: createLocalGameSessionStore(local) };
}

describe("saveNewGame beyond the limit", () => {
  it("brings seven stored games back down to five, newest kept", async () => {
    const { local, retention, store } = await setup(SAVED_BEFORE_THE_CAP);

    saveNewGame({ session: newSession(), overwrite: retention.findGameToOverwrite(), store, retention });

    expect(gameKeysIn(local)).toHaveLength(LIMIT);
    expect(gameKeysIn(local)).toContain(NEW_KEY);
    expect(gameKeysIn(local)).not.toContain("tallyboard.game:game-1");
  });

  it("returns the removal error instead of reporting success", async () => {
    const { retention, store } = await setup(LIMIT);
    const failure = new Error("cannot remove");
    const failing = { ...retention, removeSavedGame: () => { throw failure; } };

    const result = saveNewGame({ session: newSession(), overwrite: retention.findGameToOverwrite(), store, retention: failing });

    expect(result.removalError).toBe(failure);
  });
});
