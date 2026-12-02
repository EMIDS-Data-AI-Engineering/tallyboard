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

function renderWithFailingRemoval() {
  const retention = { ...inMemorySavedGameRetention(gamesNumbered(5)), removeSavedGame: () => { throw new Error("cannot remove"); } };
  const routes = [
    { path: "/games/new", element: createElement(CreateGameScreen) },
    { path: "/games/:gameId/players", element: createElement("h1", null, "Add Players") },
  ];
  const router = createMemoryRouter(routes, { initialEntries: ["/games/new"] });
  const setup = { store: createLocalGameSessionStore(localStoreWith([])), clock: () => new Date(2026, 5, 1), generateId: () => "game-new", promptDismissals: localStoreWith([]) };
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

describe("CreateGameScreen when the oldest game cannot be removed", () => {
  it("tells the user instead of moving on as if the overwrite worked", () => {
    const router = renderWithFailingRemoval();

    proceedPastWarning();

    expect(screen.getByRole("alert").textContent).toMatch(/could not be removed/);
    expect(router.state.location.pathname).toBe("/games/new");
  });

  it("lets the user continue to the saved game's players", () => {
    const router = renderWithFailingRemoval();
    proceedPastWarning();

    fireEvent.click(screen.getByRole("button", { name: "Continue to add players" }));

    expect(router.state.location.pathname).toBe("/games/game-new/players");
  });
});
