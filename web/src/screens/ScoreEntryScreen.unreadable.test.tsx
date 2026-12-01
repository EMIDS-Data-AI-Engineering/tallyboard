// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createLocalGameSessionStore } from "../games/GameSessionStore";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

describe("Score Entry with an unreadable stored game", () => {
  it("shows an alert under the Score Entry heading and no form", async () => {
    const store = createInMemoryLocalStore();
    store.write(`tallyboard.game:${SAMPLE_GAME_ID}`, { id: SAMPLE_GAME_ID, roster: [1] });

    await renderAt(`/games/${SAMPLE_GAME_ID}/score?player=Sofia`, [], { store, sessionStore: createLocalGameSessionStore(store) });

    expect(screen.getByRole("heading", { level: 1, name: "Score Entry" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toMatch(/could not be loaded/i);
    expect(screen.queryByRole("button", { name: /confirm/i })).toBeNull();
  });
});
