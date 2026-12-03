import { Stack } from "../components/Stack";
import PageHeader from "../layout/PageHeader";
import type { ReadableSavedGame, SavedGameRow } from "../savedGames/SavedGameCatalog";
import { useSavedGameCatalog } from "../savedGames/SavedGameCatalogContext";
import { completedGameHistory } from "../savedGames/completedGameHistory";
import GameHistoryEntry from "./GameHistoryEntry";
import { GAME_HISTORY_INTRO, GAME_HISTORY_TITLE, NO_COMPLETED_GAMES_MESSAGE, Notice, SAVED_GAMES_UNREADABLE_MESSAGE } from "./GameNotices";

function readHistory(list: () => SavedGameRow[]): ReadableSavedGame[] | null {
  try {
    return completedGameHistory(list());
  } catch {
    return null;
  }
}

function HistoryList({ games }: { games: readonly ReadableSavedGame[] }) {
  if (games.length === 0) return <Notice message={NO_COMPLETED_GAMES_MESSAGE} />;
  return (
    <Stack gap="cards">
      {games.map((game) => (
        <GameHistoryEntry key={game.id} game={game} />
      ))}
    </Stack>
  );
}

export default function GameHistoryScreen() {
  const games = readHistory(useSavedGameCatalog().listSavedGames);
  return (
    <>
      <PageHeader title={GAME_HISTORY_TITLE} intro={GAME_HISTORY_INTRO} />
      {games === null ? <p role="alert" className="text-danger">{SAVED_GAMES_UNREADABLE_MESSAGE}</p> : <HistoryList games={games} />}
    </>
  );
}
