import { ButtonLink } from "../components/ButtonLink";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { gameHistoryListDetailPath } from "../routes/historyBackLink";
import type { ReadableSavedGame } from "../savedGames/SavedGameCatalog";
import { VIEW_DETAILS_LABEL } from "./GameNotices";
import PlayerTotalsList from "./PlayerTotalsList";
import { createdDateLabel } from "./savedTimeLabel";

export default function GameHistoryEntry({ game }: { game: ReadableSavedGame }) {
  return (
    <article className={CARD_SURFACE_CLASSES}>
      <h2 className={CARD_HEADING_CLASSES}>{game.name}</h2>
      <p className="mt-1 text-sm text-text-muted">{createdDateLabel(game.createdAt)}</p>
      <PlayerTotalsList standings={game.standings} />
      <div className="mt-4">
        <ButtonLink variant="secondary" to={gameHistoryListDetailPath(game.id)}>
          {VIEW_DETAILS_LABEL}
        </ButtonLink>
      </div>
    </article>
  );
}
