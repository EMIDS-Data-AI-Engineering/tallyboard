import { describe, expect, it } from "vitest";
import { createGameSession } from "../games/GameSession";
import { UNCONFIGURED_GAME_BACKUP } from "../games/GameBackup";
import { createSaveStatusBoard } from "../games/saveStatusBoard";
import { createInMemoryGameSessionStore, type GameSessionStore } from "../games/GameSessionStore";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { PersistenceError } from "../persistence/persistenceError";
import { confirmSessionRoster } from "./confirmSessionRoster";

const NOW = new Date(2026, 0, 5, 9, 7);
const clock = () => NOW;
const generateId = () => "unused";
const promptDismissals = createInMemoryLocalStore();
const saveStatus = createSaveStatusBoard();
const backup = UNCONFIGURED_GAME_BACKUP;

describe("confirmSessionRoster", () => {
  it("saves the roster on the stored session", () => {
    const store = createInMemoryGameSessionStore();
    store.save(createGameSession({ id: "game-1", name: "Friday", clock }));

    confirmSessionRoster({ store, clock, generateId, promptDismissals, saveStatus, backup }, "game-1", ["Sofia"]);

    expect(store.find("game-1")).toMatchObject({ name: "Friday", roster: ["Sofia"] });
  });

  it("creates a session with a default name when the game has none stored", () => {
    const store = createInMemoryGameSessionStore();

    confirmSessionRoster({ store, clock, generateId, promptDismissals, saveStatus, backup }, "game-1", ["Sofia"]);

    expect(store.find("game-1")).toMatchObject({ id: "game-1", name: "Game 2026-01-05 09:07", roster: ["Sofia"] });
  });

  it("lets a store failure propagate", () => {
    const store: GameSessionStore = {
      find: () => null,
      save: () => {
        throw new PersistenceError("local-write-failed", "storage is full");
      },
    };

    expect(() => confirmSessionRoster({ store, clock, generateId, promptDismissals, saveStatus, backup }, "game-1", ["Sofia"])).toThrowError(
      expect.objectContaining({ kind: "local-write-failed" }),
    );
  });
});
