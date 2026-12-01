import { render } from "@testing-library/react";
import { createElement } from "react";

// Modules are loaded at call time so a missing module fails the calling test only.
const routerPackage = "react-router-dom";
const routeTableModule = "../../src/routes/routeTable";
const catalogContextModule = "../../src/savedGames/SavedGameCatalogContext";
const catalogModule = "../../src/savedGames/SavedGameCatalog";
const gameSetupModule = "../../src/games/GameSetupContext";

export const SAMPLE_GAME_ID = "game-1";

export const SCREEN_EXPECTATIONS: ReadonlyArray<readonly [string, string]> = [
  ["Home", "/"],
  ["Create New Game", "/games/new"],
  ["Saved Games", "/games"],
  ["Scoreboard", `/games/${SAMPLE_GAME_ID}`],
  ["Add Players", `/games/${SAMPLE_GAME_ID}/players`],
  ["Score Entry", `/games/${SAMPLE_GAME_ID}/score`],
  ["Round Summary", `/games/${SAMPLE_GAME_ID}/rounds/2`],
  ["Game Summary", `/games/${SAMPLE_GAME_ID}/summary`],
  ["Resume Game", `/games/${SAMPLE_GAME_ID}/resume`],
  ["Game History Detail", `/games/${SAMPLE_GAME_ID}/history`],
  ["Player Registry", "/players"],
];

export const FIXED_NOW = new Date(2026, 11, 1, 14, 30);
export const DEFAULT_GAME_NAME = "Game 2026-12-01 14:30";
export const GENERATED_GAME_ID = "game-42";

export interface GameSetup {
  store: { save(session: unknown): Promise<void> };
  clock: () => Date;
  generateId: () => string;
}

export function recordingGameStore() {
  const saved: unknown[] = [];
  return { saved, save: async (session: unknown) => void saved.push(session) };
}

export function defaultGameSetup(): GameSetup {
  return { store: recordingGameStore(), clock: () => FIXED_NOW, generateId: () => GENERATED_GAME_ID };
}

// The provider is optional here so routes render before the games module exists.
async function wrapInGameSetup(setup: GameSetup, children: unknown) {
  try {
    const { GameSetupProvider } = await import(/* @vite-ignore */ gameSetupModule);
    return createElement(GameSetupProvider, setup, children);
  } catch {
    return children;
  }
}

export async function renderAt(
  path: string,
  savedGames: readonly unknown[] = [],
  gameSetup: GameSetup = defaultGameSetup(),
) {
  const { createMemoryRouter, RouterProvider } = await import(/* @vite-ignore */ routerPackage);
  const { appRoutes } = await import(/* @vite-ignore */ routeTableModule);
  const { SavedGameCatalogProvider } = await import(/* @vite-ignore */ catalogContextModule);
  const { inMemorySavedGameCatalog } = await import(/* @vite-ignore */ catalogModule);
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  const catalog = inMemorySavedGameCatalog(savedGames);
  const routed = await wrapInGameSetup(gameSetup, createElement(RouterProvider, { router }));
  const view = render(createElement(SavedGameCatalogProvider, { catalog }, routed));
  return { router, ...view };
}
