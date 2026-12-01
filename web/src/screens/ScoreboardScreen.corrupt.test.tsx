// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createLocalGameSessionStore } from "../games/GameSessionStore";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

describe("Scoreboard with a corrupt stored game", () => {
  it("shows an alert under the Scoreboard heading instead of crashing", async () => {
    const store = createInMemoryLocalStore();
    store.write(`tallyboard.game:${SAMPLE_GAME_ID}`, { id: SAMPLE_GAME_ID, roster: [1] });

    await renderAt(`/games/${SAMPLE_GAME_ID}`, [], { store, sessionStore: createLocalGameSessionStore(store) });

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toMatch(/could not be loaded/i);
  });
});
