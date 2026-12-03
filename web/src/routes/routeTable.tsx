import type { ReactElement } from "react";
import { createRoutesFromElements, Route } from "react-router-dom";
import CreateGameScreen from "../screens/CreateGameScreen";
import AppLayout from "../layout/AppLayout";
import AddPlayersScreen from "../screens/AddPlayersScreen";
import GameHistoryScreen from "../screens/GameHistoryScreen";
import GameHistoryDetailScreen from "../screens/GameHistoryDetailScreen";
import GameSummaryScreen from "../screens/GameSummaryScreen";
import HomeScreen from "../screens/HomeScreen";
import NotFoundScreen from "../screens/NotFoundScreen";
import PlayerRegistryScreen from "../screens/PlayerRegistryScreen";
import RoundSummaryScreen from "../screens/RoundSummaryScreen";
import SavedGamesScreen from "../screens/SavedGamesScreen";
import ScoreEntryScreen from "../screens/ScoreEntryScreen";
import ScoreboardScreen from "../screens/ScoreboardScreen";
import { ROUTE_PATHS } from "./routePaths";

interface ScreenRoute {
  path: string;
  title: string;
  element: ReactElement;
}

export const SCREEN_ROUTES: readonly ScreenRoute[] = [
  { path: ROUTE_PATHS.home, title: "Home", element: <HomeScreen /> },
  { path: ROUTE_PATHS.createGame, title: "Create New Game", element: <CreateGameScreen /> },
  { path: ROUTE_PATHS.savedGames, title: "Saved Games", element: <SavedGamesScreen /> },
  { path: ROUTE_PATHS.scoreboard, title: "Scoreboard", element: <ScoreboardScreen /> },
  { path: ROUTE_PATHS.addPlayers, title: "Add Players", element: <AddPlayersScreen /> },
  { path: ROUTE_PATHS.scoreEntry, title: "Score Entry", element: <ScoreEntryScreen /> },
  { path: ROUTE_PATHS.roundSummary, title: "Round Summary", element: <RoundSummaryScreen /> },
  { path: ROUTE_PATHS.gameSummary, title: "Game Summary", element: <GameSummaryScreen /> },
  { path: ROUTE_PATHS.resumeGame, title: "Resume Game", element: <ScoreboardScreen resumed /> },
  { path: ROUTE_PATHS.gameHistory, title: "Game History", element: <GameHistoryScreen /> },
  { path: ROUTE_PATHS.gameHistoryDetail, title: "Game History", element: <GameHistoryDetailScreen /> },
  { path: ROUTE_PATHS.playerRegistry, title: "Player Registry", element: <PlayerRegistryScreen /> },
];

export const appRoutes = createRoutesFromElements(
  <Route element={<AppLayout />}>
    {SCREEN_ROUTES.map(({ path, element }) => (
      <Route key={path} path={path} element={element} />
    ))}
    <Route path={ROUTE_PATHS.notFound} element={<NotFoundScreen />} />
  </Route>,
);
