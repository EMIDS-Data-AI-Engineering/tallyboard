// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryGameSessionStore } from "../games/GameSessionStore";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

async function openScoreboard(completedAt: string | null) {
  const sessionStore = createInMemoryGameSessionStore();
  sessionStore.save({
    id: SAMPLE_GAME_ID,
    name: "Friday Rummy",
    createdAt: "2026-01-05T09:07:00.000Z",
    roster: ["Sofia", "Jane Doe"],
    scores: [],
    completedAt,
    round: 1,
  });
  await renderAt(`/games/${SAMPLE_GAME_ID}`, [], { store: createInMemoryLocalStore(), sessionStore });
}

describe("Scoreboard roster controls once the game has ended", () => {
  it("offers no rename controls", async () => {
    await openScoreboard("2026-01-05T10:00:00.000Z");

    expect(screen.queryByRole("button", { name: /edit name for/i })).toBeNull();
  });

  it("keeps rename controls while the game is active", async () => {
    await openScoreboard(null);

    expect(screen.getAllByRole("button", { name: /edit name for/i })).toHaveLength(2);
  });
});
