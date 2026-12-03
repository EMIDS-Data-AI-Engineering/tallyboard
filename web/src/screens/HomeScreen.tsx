import { useNavigate } from "react-router-dom";
import { Button } from "../components";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import PageHeader from "../layout/PageHeader";
import { ROUTE_PATHS } from "../routes/routePaths";
import { useSavedGameCatalog } from "../savedGames/SavedGameCatalogContext";
import { GAME_HISTORY_ACTION_LABEL } from "./GameNotices";
import { savedGamesNotice } from "./savedGamesNotice";

const SAVED_GAMES_NOTICE_ID = "saved-games-notice";

export default function HomeScreen() {
  const navigate = useNavigate();
  const notice = savedGamesNotice(useSavedGameCatalog().countSavedGames());

  return (
    <>
      <PageHeader title="Home" />
      <section aria-label="Primary actions" className={`flex flex-col gap-3 ${CARD_SURFACE_CLASSES}`}>
        <p className="text-sm font-semibold uppercase tracking-wide text-text-muted">Score tracker for game nights</p>
        <p className="text-lg text-text">Track every point. Every round.</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate(ROUTE_PATHS.createGame)}>Create New Game</Button>
          <Button
            variant="secondary"
            aria-describedby={notice ? SAVED_GAMES_NOTICE_ID : undefined}
            onClick={() => navigate(ROUTE_PATHS.savedGames)}
          >
            View Saved Games
          </Button>
          <Button variant="secondary" onClick={() => navigate(ROUTE_PATHS.gameHistory)}>
            {GAME_HISTORY_ACTION_LABEL}
          </Button>
        </div>
        {notice && (
          <p id={SAVED_GAMES_NOTICE_ID} className="text-sm text-text-muted">
            {notice}
          </p>
        )}
      </section>
    </>
  );
}
