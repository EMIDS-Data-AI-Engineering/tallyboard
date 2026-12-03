import { render } from "@testing-library/react";
import { createElement, type ReactElement } from "react";
import type { GameSession } from "../../src/games/GameSession";
import type { GameSessionStore } from "../../src/games/GameSessionStore";
import type { LocalStore } from "../../src/persistence/ports";
import { createInMemoryLocalStore } from "./inMemoryLocalStore";

// Modules are loaded at call time so a missing module fails the calling test only.
const routerPackage = "react-router-dom";
const routeTableModule = "../../src/routes/routeTable";
const catalogContextModule = "../../src/savedGames/SavedGameCatalogContext";
const catalogModule = "../../src/savedGames/SavedGameCatalog";
const retentionContextModule = "../../src/savedGames/SavedGameRetentionContext";
const retentionModule = "../../src/savedGames/SavedGameRetention";
const registryContextModule = "../../src/playerRegistry/PlayerRegistryContext";
const storedRegistryModule = "../../src/playerRegistry/storedPlayerRegistry";

type MemoryRouter = ReturnType<typeof import("react-router-dom").createMemoryRouter>;
const gameSetupContextModule = "../../src/games/GameSetupContext";
const gameSessionStoreModule = "../../src/games/GameSessionStore";

export const SAMPLE_GAME_ID = "game-1";
/** The id every game created through renderAt receives. */
export const CREATED_GAME_ID = "created-game-1";
const FIXED_NOW = new Date(2026, 0, 5, 9, 7);

export const SCREEN_EXPECTATIONS: ReadonlyArray<readonly [string, string]> = [
  ["Home", "/"],
  ["Create New Game", "/games/new"],
  ["Saved Games", "/games"],
  ["Scoreboard", `/games/${SAMPLE_GAME_ID}`],
  ["Add Players", `/games/${SAMPLE_GAME_ID}/players`],
  ["Score Entry", `/games/${SAMPLE_GAME_ID}/score`],
  ["Round Summary", `/games/${SAMPLE_GAME_ID}/rounds/2`],
  ["Game Summary", `/games/${SAMPLE_GAME_ID}/summary`],
  ["Scoreboard", `/games/${SAMPLE_GAME_ID}/resume`],
  ["Game History", `/games/${SAMPLE_GAME_ID}/history`],
  ["Game History", "/history"],
  ["Player Registry", "/players"],
];

/** The store handed back to tests, which seed it and so read sessions they know exist. */
export type SeededGameSessionStore = Omit<GameSessionStore, "find"> & { find(id: string): GameSession };

export interface RenderOptions {
  /** Backing storage for the player registry; pass the same store to a second render to simulate a restart. */
  store?: LocalStore;
  /** Game session store, optionally pre-seeded (for example with a confirmed roster). Defaults to a fresh in-memory store. */
  sessionStore?: GameSessionStore;
  /** Session-scoped store of dismissed round prompts. Defaults to a fresh in-memory store. */
  promptDismissals?: LocalStore;
  /** Clock the game setup reads. Defaults to a fixed time. */
  clock?: () => Date;
  /** Per-game save status board; defaults to the provider's own fresh board. */
  saveStatus?: unknown;
  /** Backup port for Retry and restore; defaults to the provider's always-unconfigured backup. */
  backup?: unknown;
  /** Catalog override, for screens that list saved games. */
  catalog?: unknown;
  /** Retention override; defaults to an in-memory retention over the seeded games. */
  retention?: unknown;
}

async function withPlayerRegistry(store: LocalStore, children: ReactElement): Promise<ReactElement> {
  try {
    const { PlayerRegistryProvider } = await import(/* @vite-ignore */ registryContextModule);
    const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
    return createElement(PlayerRegistryProvider, { registry: createStoredPlayerRegistry(store) }, children);
  } catch {
    // Registry modules not built yet: render without a provider so unrelated route tests keep running.
    return children;
  }
}

async function withGameSetup(
  children: ReactElement,
  sessionStore?: GameSessionStore,
  promptDismissals: LocalStore = createInMemoryLocalStore(),
  clock: () => Date = () => FIXED_NOW,
  extras: Record<string, unknown> = {},
): Promise<ReactElement> {
  try {
    const { GameSetupProvider } = await import(/* @vite-ignore */ gameSetupContextModule);
    const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ gameSessionStoreModule);
    const setup = { store: sessionStore ?? createInMemoryGameSessionStore(), clock, generateId: () => CREATED_GAME_ID, promptDismissals, ...extras };
    return createElement(GameSetupProvider, setup, children);
  } catch {
    // Games modules not built yet: render without a provider so unrelated route tests keep running.
    return children;
  }
}

export async function renderAt(
  path: string,
  savedGames: readonly unknown[] = [],
  { store = createInMemoryLocalStore(), sessionStore, promptDismissals, clock, saveStatus, backup, catalog: catalogOverride, retention: retentionOverride }: RenderOptions = {},
) {
  const { createMemoryRouter, RouterProvider } = await import(/* @vite-ignore */ routerPackage);
  const { appRoutes } = await import(/* @vite-ignore */ routeTableModule);
  const { SavedGameCatalogProvider } = await import(/* @vite-ignore */ catalogContextModule);
  const { inMemorySavedGameCatalog } = await import(/* @vite-ignore */ catalogModule);
  const router: MemoryRouter = createMemoryRouter(appRoutes, { initialEntries: [path] });
  const catalog = catalogOverride ?? inMemorySavedGameCatalog(savedGames);
  const { SavedGameRetentionProvider } = await import(/* @vite-ignore */ retentionContextModule);
  const { inMemorySavedGameRetention } = await import(/* @vite-ignore */ retentionModule);
  const retention = retentionOverride ?? inMemorySavedGameRetention(savedGames);
  const routed = createElement(
    SavedGameCatalogProvider,
    { catalog },
    createElement(SavedGameRetentionProvider, { retention }, createElement(RouterProvider, { router })),
  );
  const view = render(await withGameSetup(await withPlayerRegistry(store, routed), sessionStore, promptDismissals, clock, definedOnly({ saveStatus, backup })));
  return { router, store, sessionStore: sessionStore as SeededGameSessionStore, ...view };
}

function definedOnly(values: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined));
}
