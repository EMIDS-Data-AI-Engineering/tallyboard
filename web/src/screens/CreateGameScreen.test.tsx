// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { PersistenceError } from "../persistence/persistenceError";

const screenModule = "./CreateGameScreen";
const contextModule = "../games/GameSetupContext";
const storeModule = "../games/GameSessionStore";
const retentionContextModule = "../savedGames/SavedGameRetentionContext";
const retentionModule = "../savedGames/SavedGameRetention";
const routerPackage = "react-router-dom";
const GAME_ID = "game-42";
const STORAGE_KEY = `tallyboard.game:${GAME_ID}`;
const CLOCK_MOMENT = new Date(2026, 0, 5, 9, 7);
const SUBMIT_NAME = "Create & add players";
const OVER_LIMIT_NAME = "a".repeat(61);

afterEach(cleanup);

const failingStore = {
  save() {
    throw new PersistenceError("local-write-failed", "storage is full");
  },
};

async function renderScreen(chooseStore?: (local: ReturnType<typeof createInMemoryLocalStore>) => unknown) {
  const { default: CreateGameScreen } = await import(/* @vite-ignore */ screenModule);
  const { GameSetupProvider } = await import(/* @vite-ignore */ contextModule);
  const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);
  const { SavedGameRetentionProvider } = await import(/* @vite-ignore */ retentionContextModule);
  const { inMemorySavedGameRetention } = await import(/* @vite-ignore */ retentionModule);
  const { createMemoryRouter, RouterProvider } = await import(/* @vite-ignore */ routerPackage);
  const local = createInMemoryLocalStore();
  const store = chooseStore ? chooseStore(local) : createLocalGameSessionStore(local);
  const routes = [
    { path: "/games/new", element: createElement(CreateGameScreen) },
    { path: "/games/:gameId/players", element: createElement("h1", null, "Add Players") },
    { path: "/", element: createElement("h1", null, "Home") },
  ];
  const router = createMemoryRouter(routes, { initialEntries: ["/games/new"] });
  const setup = { store, clock: () => CLOCK_MOMENT, generateId: () => GAME_ID };
  const view = render(
    createElement(
      GameSetupProvider,
      setup,
      createElement(SavedGameRetentionProvider, { retention: inMemorySavedGameRetention([]) }, createElement(RouterProvider, { router })),
    ),
  );
  return { router, local, ...view };
}

function nameInput() {
  return screen.getByLabelText("Session name") as HTMLInputElement;
}

function submitWithName(name: string) {
  fireEvent.change(nameInput(), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: SUBMIT_NAME }));
}

describe("CreateGameScreen structure", () => {
  it("has a single Create New Game heading and a Cancel link back to Home", async () => {
    await renderScreen();

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Create New Game");
    expect(screen.getByText("Cancel").closest("a, button")).not.toBeNull();
  });

  it("returns to Home when Cancel is chosen", async () => {
    const { router } = await renderScreen();

    fireEvent.click(screen.getByText("Cancel"));

    expect(router.state.location.pathname).toBe("/");
  });
});

describe("CreateGameScreen focus", () => {
  it("focuses the name input on load", async () => {
    await renderScreen();

    expect(document.activeElement).toBe(nameInput());
  });
});

describe("CreateGameScreen creation", () => {
  it("stores a new session with the submitted trimmed name", async () => {
    const { local } = await renderScreen();

    submitWithName("  Friday Rummy  ");

    expect(local.read(STORAGE_KEY)).toMatchObject({ id: GAME_ID, name: "Friday Rummy" });
  });

  it("stores the default 'Game YYYY-MM-DD HH:mm' name when the field is blank", async () => {
    const { local } = await renderScreen();

    submitWithName("");

    expect(local.read(STORAGE_KEY)).toMatchObject({ name: "Game 2026-01-05 09:07" });
  });

  it("stores the default name when the field holds only whitespace", async () => {
    const { local } = await renderScreen();

    submitWithName("    ");

    expect(local.read(STORAGE_KEY)).toMatchObject({ name: "Game 2026-01-05 09:07" });
  });

  it("redirects to the Add Players screen for the new session", async () => {
    const { router } = await renderScreen();

    submitWithName("Friday Rummy");

    expect(router.state.location.pathname).toBe(`/games/${GAME_ID}/players`);
    expect(await screen.findByRole("heading", { level: 1, name: "Add Players" })).toBeTruthy();
  });
});

describe("CreateGameScreen refusals", () => {
  it("refuses a name over 60 characters with an alert and stores nothing", async () => {
    const { local, router } = await renderScreen();

    submitWithName(OVER_LIMIT_NAME);

    expect((await screen.findByRole("alert")).textContent).not.toBe("");
    expect(local.read(STORAGE_KEY)).toBeNull();
    expect(router.state.location.pathname).toBe("/games/new");
  });

  it("stays on the screen with an alert when the store rejects", async () => {
    const { router } = await renderScreen(() => failingStore);

    submitWithName("Friday Rummy");

    expect((await screen.findByRole("alert")).textContent).not.toBe("");
    expect(router.state.location.pathname).toBe("/games/new");
  });
});

describe("CreateGameScreen accessibility", () => {
  it("has no axe violations in idle and error states", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderScreen();
    expect((await axe(container)).violations).toEqual([]);

    submitWithName(OVER_LIMIT_NAME);

    await screen.findByRole("alert");
    expect((await axe(container)).violations).toEqual([]);
  });
});
