// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { GameSetupProvider } from "../games/GameSetupContext";
import { createLocalGameSessionStore } from "../games/GameSessionStore";
import { SavedGameRetentionProvider } from "../savedGames/SavedGameRetentionContext";
import { inMemorySavedGameRetention } from "../savedGames/SavedGameRetention";
import { gamesNumbered, localStoreWith } from "../../tests/support/savedGameLimit";
import CreateGameScreen from "./CreateGameScreen";

afterEach(cleanup);

const failingSave = { save() { throw new Error("storage full"); }, find: () => null };

function renderFailing({ failRemoval = true, failSave = false } = {}) {
  const retention = { ...inMemorySavedGameRetention(gamesNumbered(5)), removeSavedGame: () => { if (failRemoval) throw new Error("cannot remove"); } };
  const routes = [
    { path: "/games/new", element: createElement(CreateGameScreen) },
    { path: "/games/:gameId/players", element: createElement("h1", null, "Add Players") },
  ];
  const router = createMemoryRouter(routes, { initialEntries: ["/games/new"] });
  const setup = { store: failSave ? failingSave : createLocalGameSessionStore(localStoreWith([])), clock: () => new Date(2026, 5, 1), generateId: () => "game-new", promptDismissals: localStoreWith([]) };
  render(
    <GameSetupProvider {...setup}>
      <SavedGameRetentionProvider retention={retention}>
        <RouterProvider router={router} />
      </SavedGameRetentionProvider>
    </GameSetupProvider>,
  );
  return router;
}

function proceedPastWarning() {
  fireEvent.click(screen.getByRole("button", { name: "Create & add players" }));
  fireEvent.click(screen.getByRole("button", { name: "Proceed" }));
}

describe("CreateGameScreen after a failed Proceed", () => {
  it("offers no second Create button once the new game is saved but the oldest could not be removed", () => {
    renderFailing();

    proceedPastWarning();

    expect(screen.queryByRole("button", { name: "Create & add players" })).toBeNull();
  });

  it("moves focus to Continue to add players after a failed removal", () => {
    renderFailing();

    proceedPastWarning();

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Continue to add players" }));
  });

  it("moves focus to the Create button after a failed save", () => {
    renderFailing({ failRemoval: false, failSave: true });

    proceedPastWarning();

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Create & add players" }));
  });
});
