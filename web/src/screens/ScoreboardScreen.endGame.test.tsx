// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

const sessionStoreModule = "../games/GameSessionStore";
const COMPLETED_AT = "2026-01-05T10:00:00.000Z";
const END_GAME_LABEL = "End Game";

const sampleSession = (completedAt: string | null) => ({
  id: SAMPLE_GAME_ID,
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores: [],
  completedAt,
  round: 1,
});

async function openScoreboard(completedAt: string | null = null, failSaves = false) {
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const inMemory = createInMemoryGameSessionStore();
  inMemory.save(sampleSession(completedAt));
  const sessionStore = failSaves
    ? { find: inMemory.find, save: () => { throw new Error("storage is full"); } }
    : inMemory;
  const view = await renderAt(`/games/${SAMPLE_GAME_ID}`, [], { store: createInMemoryLocalStore(), sessionStore });
  return { ...view, sessionStore };
}

const endGameButton = () => screen.getByRole("button", { name: END_GAME_LABEL }) as HTMLButtonElement;

describe("Scoreboard End Game", () => {
  it("shows an enabled End Game button at least 44px tall", async () => {
    await openScoreboard();

    expect(endGameButton().disabled).toBe(false);
    expect(endGameButton().className).toContain("min-h-11");
  });

  it("End Game saves the game as completed and opens the game summary", async () => {
    const { router, sessionStore } = await openScoreboard();

    fireEvent.click(endGameButton());
    fireEvent.click(screen.getByRole("button", { name: "End game" }));

    expect(sessionStore.find(SAMPLE_GAME_ID)?.completedAt).toEqual(expect.any(String));
    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}/summary`);
  });

  it("a completed game shows no End Game button", async () => {
    await openScoreboard(COMPLETED_AT);

    expect(screen.queryByRole("button", { name: END_GAME_LABEL })).toBeNull();
    expect(screen.getByRole("region", { name: /live standings/i })).toBeTruthy();
  });

  it("a completed game says that it has ended", async () => {
    await openScoreboard(COMPLETED_AT);

    expect(screen.getByText(/this game has ended/i)).toBeTruthy();
  });

  it("stays on the scoreboard and alerts when the game cannot be saved", async () => {
    const { router } = await openScoreboard(null, true);

    fireEvent.click(endGameButton());
    fireEvent.click(screen.getByRole("button", { name: "End game" }));

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}`);
  });
});
