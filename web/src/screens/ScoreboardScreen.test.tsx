// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

const sessionStoreModule = "../games/GameSessionStore";
const SCOREBOARD_PATH = `/games/${SAMPLE_GAME_ID}`;
const REGISTRY_KEY = "tallyboard.player-registry.v1";
const BEGIN_GAME_LABEL = "Begin Game";

async function openScoreboard(roster: string[], gameId = SAMPLE_GAME_ID) {
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const sessionStore = createInMemoryGameSessionStore();
  sessionStore.save({ id: SAMPLE_GAME_ID, name: "Friday Rummy", createdAt: "2026-01-05T09:07:00.000Z", roster, scores: [], completedAt: null, round: 1 });
  const store = createInMemoryLocalStore();
  const view = await renderAt(`/games/${gameId}`, [], { store, sessionStore });
  return { ...view, sessionStore, store };
}

const grid = () => screen.getByRole("region", { name: /confirmed players/i });
const beginGame = () => screen.getByRole("button", { name: BEGIN_GAME_LABEL }) as HTMLButtonElement;
const editButton = (name: string) => screen.getByRole("button", { name: `Edit name for ${name}` });
const renameInput = () => screen.getByRole("textbox") as HTMLInputElement;
const saveButton = () => screen.getByRole("button", { name: "Save" });

function renameTo(newName: string) {
  fireEvent.change(renameInput(), { target: { value: newName } });
  fireEvent.click(saveButton());
}

describe("Scoreboard confirmed roster", () => {
  it("AC1 lists every confirmed player name in the confirmed-players grid before any round", async () => {
    await openScoreboard(["Sofia", "Player One", "Jane Doe"]);

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    const names = within(grid()).getAllByText(/Sofia|Player One|Jane Doe/).map((node) => node.textContent);
    expect(names).toEqual(["Sofia", "Player One", "Jane Doe"]);
  });

  it("shows a not-found message for an unknown game", async () => {
    await openScoreboard(["Sofia"], "unknown-game");

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(screen.getByText(/game not found/i)).toBeTruthy();
    expect(screen.queryByRole("region", { name: /confirmed players/i })).toBeNull();
  });

  it("has no axe violations with a confirmed roster", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard(["Sofia", "Player One"]);

    expect(grid()).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("has no axe violations while editing a name", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard(["Sofia", "Player One"]);

    fireEvent.click(editButton("Sofia"));
    renameTo(" ");

    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("Scoreboard rename", () => {
  it("AC2 offers an edit action for each listed player", async () => {
    await openScoreboard(["Sofia", "Player One"]);

    expect(editButton("Sofia")).toBeTruthy();
    expect(editButton("Player One")).toBeTruthy();
  });

  it("AC2 correcting a misspelled name updates the grid and the saved session", async () => {
    const { sessionStore, store } = await openScoreboard(["Sofa", "Player One"]);

    fireEvent.click(editButton("Sofa"));
    renameTo("Sofia");

    const names = within(grid()).getAllByText(/Sofia|Sofa|Player One/).map((node) => node.textContent);
    expect(names).toEqual(["Sofia", "Player One"]);
    expect(sessionStore.find(SAMPLE_GAME_ID).roster).toEqual(["Sofia", "Player One"]);
    expect(store.read(REGISTRY_KEY)).toContain("Sofia");
  });

  it("AC2 cancelling an edit keeps the original name", async () => {
    const { sessionStore } = await openScoreboard(["Sofa"]);

    fireEvent.click(editButton("Sofa"));
    fireEvent.change(renameInput(), { target: { value: "Sofia" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(within(grid()).getByText("Sofa")).toBeTruthy();
    expect(sessionStore.find(SAMPLE_GAME_ID).roster).toEqual(["Sofa"]);
  });

  it("AC2 refuses a blank or duplicate corrected name with an announced error", async () => {
    const { sessionStore } = await openScoreboard(["Sofia", "Player One"]);

    fireEvent.click(editButton("Player One"));
    renameTo("   ");
    expect(screen.getByRole("alert").textContent).not.toBe("");

    renameTo("SOFIA");
    expect(screen.getByRole("alert").textContent).not.toBe("");
    expect(sessionStore.find(SAMPLE_GAME_ID).roster).toEqual(["Sofia", "Player One"]);
  });
});

describe("Scoreboard Begin Game", () => {
  it("AC3 shows an enabled Begin Game button when at least one player is listed", async () => {
    await openScoreboard(["Sofia"]);

    expect(beginGame().disabled).toBe(false);
  });

  it("AC3 Begin Game navigates to score entry", async () => {
    const { router } = await openScoreboard(["Sofia"]);

    await act(async () => fireEvent.click(beginGame()));

    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}/score`);
  });

  it("AC3 Begin Game is disabled when the roster is empty", async () => {
    await openScoreboard([]);

    expect(beginGame().disabled).toBe(true);
  });
});
