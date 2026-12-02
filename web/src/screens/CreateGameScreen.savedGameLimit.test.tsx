// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { PersistenceError } from "../persistence/persistenceError";
import { gameKeysIn, gamesNumbered, localStoreWith, OLDEST_GAME_NAME, storedRetentionOver } from "../../tests/support/savedGameLimit";

const screenModule = "./CreateGameScreen";
const setupModule = "../games/GameSetupContext";
const sessionStoreModule = "../games/GameSessionStore";
const retentionContextModule = "../savedGames/SavedGameRetentionContext";
const routerPackage = "react-router-dom";
const NEW_ID = "game-new";
const NEW_KEY = `tallyboard.game:${NEW_ID}`;
const OLDEST_KEY = "tallyboard.game:game-1";
const CREATE_BUTTON = "Create & add players";

afterEach(cleanup);

const failingStore = {
  save() {
    throw new PersistenceError("local-write-failed", "storage is full");
  },
  find: () => null,
};

interface ScreenOptions {
  games?: ReadonlyArray<{ id: string }>;
  rawGames?: Record<string, string>;
  chooseStore?: unknown;
}

async function renderScreen({ games = [], rawGames = {}, chooseStore }: ScreenOptions = {}) {
  const { default: CreateGameScreen } = await import(/* @vite-ignore */ screenModule);
  const { GameSetupProvider } = await import(/* @vite-ignore */ setupModule);
  const { createLocalGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const { SavedGameRetentionProvider } = await import(/* @vite-ignore */ retentionContextModule);
  const { createMemoryRouter, RouterProvider } = await import(/* @vite-ignore */ routerPackage);
  const local = localStoreWith(games);
  Object.entries(rawGames).forEach(([key, text]) => local.backing.set(key, text));
  const { retention } = await storedRetentionOver(local);
  const routes = [
    { path: "/games/new", element: createElement(CreateGameScreen) },
    { path: "/games/:gameId/players", element: createElement("h1", null, "Add Players") },
    { path: "/", element: createElement("h1", null, "Home") },
  ];
  const router = createMemoryRouter(routes, { initialEntries: ["/games/new"] });
  const setup = { store: chooseStore ?? createLocalGameSessionStore(local), clock: () => new Date(2026, 5, 1), generateId: () => NEW_ID };
  const provided = createElement(GameSetupProvider, setup, createElement(SavedGameRetentionProvider, { retention }, createElement(RouterProvider, { router })));
  return { router, local, ...render(provided) };
}

const createButton = () => screen.getByRole("button", { name: CREATE_BUTTON });
const warning = () => screen.getByRole("alert");
const warningButton = (name: string) => within(warning()).getByRole("button", { name });

function submit() {
  fireEvent.change(screen.getByLabelText("Session name"), { target: { value: "Sixth game" } });
  fireEvent.click(createButton());
}

describe("CreateGameScreen with five saved games", () => {
  it("warns that the oldest saved game will be overwritten when five games are stored", async () => {
    const { local, router } = await renderScreen({ games: gamesNumbered(5) });

    submit();

    expect(warning().textContent).toContain(OLDEST_GAME_NAME);
    expect(warning().textContent).toMatch(/overwritten/i);
    expect(gameKeysIn(local)).toHaveLength(5);
    expect(gameKeysIn(local)).not.toContain(NEW_KEY);
    expect(router.state.location.pathname).toBe("/games/new");
  });

  it("names an unreadable oldest game as 'an unreadable saved game'", async () => {
    await renderScreen({ games: gamesNumbered(4), rawGames: { "tallyboard.game:broken": "{broken" } });

    submit();

    expect(warning().textContent).toContain("an unreadable saved game");
  });

  it("focuses Proceed when the warning opens", async () => {
    await renderScreen({ games: gamesNumbered(5) });

    submit();

    expect(document.activeElement).toBe(warningButton("Proceed"));
  });

  it("removes the oldest game and stores the new session when the user proceeds", async () => {
    const { local, router } = await renderScreen({ games: gamesNumbered(5) });
    submit();

    fireEvent.click(warningButton("Proceed"));

    expect(gameKeysIn(local)).toHaveLength(5);
    expect(gameKeysIn(local)).toContain(NEW_KEY);
    expect(gameKeysIn(local)).not.toContain(OLDEST_KEY);
    expect(router.state.location.pathname).toBe(`/games/${NEW_ID}/players`);
  });

  it("writes nothing and returns focus to Create when the user cancels", async () => {
    const { local, router } = await renderScreen({ games: gamesNumbered(5) });
    submit();

    fireEvent.click(warningButton("Cancel"));

    expect(screen.queryByRole("alert")).toBeNull();
    expect(gameKeysIn(local)).toEqual(gamesNumbered(5).map((game) => `tallyboard.game:${game.id}`));
    expect(document.activeElement).toBe(createButton());
    expect(router.state.location.pathname).toBe("/games/new");
  });

  it("keeps the oldest game and stays put when Proceed cannot save the new game", async () => {
    const { local, router } = await renderScreen({ games: gamesNumbered(5), chooseStore: failingStore });
    submit();

    fireEvent.click(warningButton("Proceed"));

    expect(gameKeysIn(local)).toContain(OLDEST_KEY);
    expect(router.state.location.pathname).toBe("/games/new");
    expect((await screen.findByRole("alert")).textContent).toMatch(/could not be saved/i);
  });

  it("shows the save-failed message instead of saving when storage cannot be listed", async () => {
    const { local, router } = await renderScreen({ games: gamesNumbered(5) });
    const unlistable = Object.assign(local, {
      keys: () => {
        throw new PersistenceError("local-read-failed", "Browser storage cannot list its keys.");
      },
    });

    submit();

    expect(unlistable.backing.has(NEW_KEY)).toBe(false);
    expect((await screen.findByRole("alert")).textContent).toMatch(/could not be saved/i);
    expect(router.state.location.pathname).toBe("/games/new");
  });
});

describe("CreateGameScreen below five saved games", () => {
  it.each([[4], [0]])("saves without a warning when %i games are stored", async (storedCount) => {
    const { local, router } = await renderScreen({ games: gamesNumbered(storedCount) });

    submit();

    expect(screen.queryByRole("alert")).toBeNull();
    expect(gameKeysIn(local)).toHaveLength(storedCount + 1);
    expect(gameKeysIn(local)).toContain(NEW_KEY);
    expect(router.state.location.pathname).toBe(`/games/${NEW_ID}/players`);
  });
});
