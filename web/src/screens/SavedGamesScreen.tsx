import { Link } from "react-router-dom";
import { Stack } from "../components/Stack";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import PageHeader from "../layout/PageHeader";
import { scoreboardPath } from "../routes/routePaths";
import type { SavedGameRow } from "../savedGames/SavedGameCatalog";
import { SAVED_GAME_LIMIT, visibleSavedGames } from "../savedGames/savedGameLimit";
import { useSavedGameCatalog } from "../savedGames/SavedGameCatalogContext";
import { NO_SAVED_GAMES_MESSAGE, SAVED_GAME_UNREADABLE_MESSAGE, SAVED_GAMES_UNREADABLE_MESSAGE, savedGameStateLabel } from "./GameNotices";
import { createdDateLabel } from "./savedTimeLabel";

const LIMIT_INTRO = `Up to ${SAVED_GAME_LIMIT} sessions are stored automatically.`;
const LINK_CLASSES = "font-medium text-primary underline";

function SavedGameItem({ row }: { row: SavedGameRow }) {
  if (!row.readable) {
    return (
      <article className={CARD_SURFACE_CLASSES}>
        <h2 className="font-medium">
          <Link to={scoreboardPath(row.id)} className={LINK_CLASSES}>
            Game {row.id}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-danger">{SAVED_GAME_UNREADABLE_MESSAGE}</p>
      </article>
    );
  }
  return (
    <article className={CARD_SURFACE_CLASSES}>
      <h2 className="font-medium">
        <Link to={scoreboardPath(row.id)} className={LINK_CLASSES}>
          {row.name}
        </Link>
      </h2>
      <p className="mt-1 text-sm text-text-muted">
        <span>{createdDateLabel(row.createdAt)}</span> · <span>{savedGameStateLabel(row)}</span>
      </p>
    </article>
  );
}

function listRows(list: () => SavedGameRow[]): SavedGameRow[] | null {
  try {
    return visibleSavedGames(list());
  } catch {
    return null;
  }
}

export default function SavedGamesScreen() {
  const rows = listRows(useSavedGameCatalog().listSavedGames);
  return (
    <>
      <PageHeader title="Saved Games" intro={LIMIT_INTRO} />
      {rows === null && <p role="alert" className="text-danger">{SAVED_GAMES_UNREADABLE_MESSAGE}</p>}
      {rows?.length === 0 && <p className="text-text-muted">{NO_SAVED_GAMES_MESSAGE}</p>}
      {rows && rows.length > 0 && (
        <Stack gap="cards">
          {rows.map((row) => (
            <SavedGameItem key={row.id} row={row} />
          ))}
        </Stack>
      )}
    </>
  );
}
