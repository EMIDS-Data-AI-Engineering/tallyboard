import { useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "./routes/routeTable";
import { createLocalStorageStore } from "./persistence/localStorageStore";
import { createAutoSavingGameSessionStore } from "./persistence/autoSavingGameSessionStore";
import { createBrowserPersistence } from "./persistence/browserPersistence";
import { createSyncedGameBackup } from "./persistence/syncedGameBackup";
import { createSyncOutcomeRecorder } from "./persistence/syncOutcomeRecorder";
import { installSyncRetries } from "./persistence/syncRetryTriggers";
import { GameSetupProvider } from "./games/GameSetupContext";
import { createSaveStatusBoard } from "./games/saveStatusBoard";
import { PlayerRegistryProvider } from "./playerRegistry/PlayerRegistryContext";
import { createStoredPlayerRegistry } from "./playerRegistry/storedPlayerRegistry";
import { createLocalPendingSyncLedger } from "./persistence/localPendingSyncLedger";
import { SavedGameRetentionProvider } from "./savedGames/SavedGameRetentionContext";
import { createStoredSavedGameRetention } from "./savedGames/storedSavedGameRetention";
import { SavedGameCatalogProvider } from "./savedGames/SavedGameCatalogContext";
import { createStoredSavedGameCatalog } from "./savedGames/storedSavedGameCatalog";

// Composition root. Games are saved to local storage first, then synced to the backend in the background.
const clock = () => new Date();
const persistence = createBrowserPersistence();
const saveStatus = createSaveStatusBoard();
const localStore = createLocalStorageStore(window.localStorage);
const savedGameRetention = createStoredSavedGameRetention(localStore, createLocalPendingSyncLedger(localStore));
const savedGameCatalog = createStoredSavedGameCatalog(localStore);
// The player registry stays local-only; only games are synced.
const playerRegistry = createStoredPlayerRegistry(localStore);
const syncOutcomes = createSyncOutcomeRecorder(saveStatus, clock);
const gameSetup = {
  store: createAutoSavingGameSessionStore({ persistence, board: saveStatus, clock }),
  clock,
  generateId: () => crypto.randomUUID(),
  // Dismissed round prompts last for the browser session only.
  promptDismissals: createLocalStorageStore(window.sessionStorage),
  saveStatus,
  backup: createSyncedGameBackup({ persistence, board: saveStatus, clock }),
};

export default function App() {
  const [router] = useState(() => createBrowserRouter(appRoutes));
  useEffect(() => installSyncRetries(persistence, syncOutcomes.outcomes), []);
  return (
    <SavedGameCatalogProvider catalog={savedGameCatalog}>
      <PlayerRegistryProvider registry={playerRegistry}>
        <GameSetupProvider {...gameSetup}>
          <SavedGameRetentionProvider retention={savedGameRetention}>
            <RouterProvider router={router} />
          </SavedGameRetentionProvider>
        </GameSetupProvider>
      </PlayerRegistryProvider>
    </SavedGameCatalogProvider>
  );
}
