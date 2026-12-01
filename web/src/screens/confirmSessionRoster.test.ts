import { describe, expect, it } from "vitest";
import { createGameSession } from "../games/GameSession";
import { createInMemoryGameSessionStore } from "../games/GameSessionStore";
import { confirmSessionRoster } from "./confirmSessionRoster";

const NOW = new Date(2026, 0, 5, 9, 7);

function setupWith(store = createInMemoryGameSessionStore()) {
  return { store, clock: () => NOW, generateId: () => "unused" };
}

describe("confirmSessionRoster", () => {
  it("saves the roster on the existing session", () => {
    const setup = setupWith();
    setup.store.save(createGameSession({ id: "game-1", name: "Friday", clock: () => NOW }));

    confirmSessionRoster(setup, "game-1", ["Sofia", "Player One"]);

    expect(setup.store.find("game-1")).toMatchObject({ name: "Friday", roster: ["Sofia", "Player One"] });
  });

  it("creates a session for a game that has none yet", () => {
    const setup = setupWith();

    confirmSessionRoster(setup, "game-9", ["Sofia"]);

    expect(setup.store.find("game-9")).toMatchObject({ id: "game-9", roster: ["Sofia"] });
  });

  it("propagates a store failure", () => {
    const store = { ...createInMemoryGameSessionStore(), save: () => { throw new Error("disk full"); } };

    expect(() => confirmSessionRoster(setupWith(store), "game-1", ["Sofia"])).toThrow("disk full");
  });
});
