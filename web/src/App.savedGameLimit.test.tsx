// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gamesNumbered } from "../tests/support/savedGameLimit";

const appModule = "./App";
const GAME_PREFIX = "tallyboard.game:";

beforeEach(() => {
  window.localStorage.clear();
  vi.resetModules();
});
afterEach(cleanup);

const storedGameKeys = () =>
  Object.keys(window.localStorage).filter((key) => key.startsWith(GAME_PREFIX)).sort();

/** Opens the running app on Create New Game with five games already stored, then submits a sixth. */
async function createSixthGame() {
  gamesNumbered(5).forEach((game) => window.localStorage.setItem(`${GAME_PREFIX}${game.id}`, JSON.stringify(game)));
  window.history.pushState({}, "", "/games/new");
  const { default: App } = await import(/* @vite-ignore */ appModule);
  render(<App />);
  fireEvent.change(screen.getByLabelText("Session name"), { target: { value: "Sixth game" } });
  fireEvent.click(screen.getByRole("button", { name: "Create & add players" }));
}

describe("App saved game limit", () => {
  it("shows the overwrite warning for a sixth game created in the running app", async () => {
    await createSixthGame();

    expect(within(screen.getByRole("alert")).getByText(/Game 1/)).toBeTruthy();
    expect(storedGameKeys()).toHaveLength(5);
  });

  it("leaves five stored games, the oldest gone and the new one present, after Proceed", async () => {
    await createSixthGame();

    fireEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Proceed" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Add Players" })).toBeTruthy();
    expect(storedGameKeys()).toHaveLength(5);
    expect(storedGameKeys()).not.toContain(`${GAME_PREFIX}game-1`);
    expect(storedGameKeys().filter((key) => !key.startsWith(`${GAME_PREFIX}game-`))).toHaveLength(1);
  });
});
