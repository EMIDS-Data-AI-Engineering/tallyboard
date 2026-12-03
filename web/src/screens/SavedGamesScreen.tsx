import { useState } from "react";
import { Stack } from "../components/Stack";
import { ButtonLink } from "../components/ButtonLink";
import PageHeader from "../layout/PageHeader";
import { ROUTE_PATHS } from "../routes/routePaths";
import type { SavedGameRow } from "../savedGames/SavedGameCatalog";
import { SAVED_GAME_LIMIT, visibleSavedGames } from "../savedGames/savedGameLimit";
import { useSavedGameCatalog } from "../savedGames/SavedGameCatalogContext";
import { CREATE_NEW_GAME_LABEL, NO_SAVED_GAMES_MESSAGE, SAVED_GAMES_UNREADABLE_MESSAGE } from "./GameNotices";
import { SavedGameEntry, UnreadableSavedGameEntry } from "./SavedGameEntry";

const LIMIT_INTRO = `Up to ${SAVED_GAME_LIMIT} sessions are stored automatically.`;
function listRows(list: () => SavedGameRow[]): SavedGameRow[] | null {
  try {
    return visibleSavedGames(list());
  } catch {
    return null;
  }
}

export default function SavedGamesScreen() {
  const rows = listRows(useSavedGameCatalog().listSavedGames);
  const [openGameId, setOpenGameId] = useState<string | null>(null);
  const toggle = (id: string) => setOpenGameId((current) => (current === id ? null : id));
  return (
    <>
      <PageHeader title="Saved Games" intro={LIMIT_INTRO} />
      {rows === null && <p role="alert" className="text-danger">{SAVED_GAMES_UNREADABLE_MESSAGE}</p>}
      {rows?.length === 0 && (
        <>
          <p className="mb-4 text-text-muted">{NO_SAVED_GAMES_MESSAGE}</p>
          <ButtonLink to={ROUTE_PATHS.createGame}>{CREATE_NEW_GAME_LABEL}</ButtonLink>
        </>
      )}
      {rows && rows.length > 0 && (
        <Stack gap="cards">
          {rows.map((row) =>
            row.readable ? (
              <SavedGameEntry key={row.id} game={row} open={openGameId === row.id} onToggle={() => toggle(row.id)} />
            ) : (
              <UnreadableSavedGameEntry key={row.id} game={row} />
            ),
          )}
        </Stack>
      )}
    </>
  );
}
