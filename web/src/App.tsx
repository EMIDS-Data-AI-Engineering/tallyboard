import { useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "./routes/routeTable";
import { createLocalStorageStore } from "./persistence/localStorageStore";
import { createLocalGameSessionStore } from "./games/GameSessionStore";
import { GameSetupProvider } from "./games/GameSetupContext";
import { PlayerRegistryProvider } from "./playerRegistry/PlayerRegistryContext";
import { createStoredPlayerRegistry } from "./playerRegistry/storedPlayerRegistry";
import { inMemorySavedGameCatalog } from "./savedGames/SavedGameCatalog";
import { SavedGameCatalogProvider } from "./savedGames/SavedGameCatalogContext";

// Composition root. Nothing persists games yet, so the catalog is honestly empty.
const savedGameCatalog = inMemorySavedGameCatalog([]);
// The registry is local-only until backend sync (TAL-19) is wired in.
const localStore = createLocalStorageStore(window.localStorage);
const playerRegistry = createStoredPlayerRegistry(localStore);
const gameSetup = {
  store: createLocalGameSessionStore(localStore),
  clock: () => new Date(),
  generateId: () => crypto.randomUUID(),
  // Dismissed round prompts last for the browser session only.
  promptDismissals: createLocalStorageStore(window.sessionStorage),
};

export default function App() {
  const [router] = useState(() => createBrowserRouter(appRoutes));
  return (
    <SavedGameCatalogProvider catalog={savedGameCatalog}>
      <PlayerRegistryProvider registry={playerRegistry}>
        <GameSetupProvider {...gameSetup}>
          <RouterProvider router={router} />
        </GameSetupProvider>
      </PlayerRegistryProvider>
    </SavedGameCatalogProvider>
  );
}
