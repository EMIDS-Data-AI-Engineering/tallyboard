import { Link } from "react-router-dom";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import { scoreboardPath } from "../routes/routePaths";
import type { ReadableSavedGame, UnreadableSavedGame } from "../savedGames/SavedGameCatalog";
import { playerCountLabel, roundCountLabel, SAVED_GAME_UNREADABLE_MESSAGE, savedGameStateLabel } from "./GameNotices";
import { nameButtonId, optionsId, SavedGameOptions } from "./SavedGameOptions";
import { createdDateLabel } from "./savedTimeLabel";

const LINK_CLASSES = "font-medium text-primary underline";
const NAME_BUTTON_CLASSES = `inline-flex min-h-11 min-w-11 items-center rounded-md px-2 text-left ${LINK_CLASSES} ${FOCUS_RING_CLASSES}`;

export function UnreadableSavedGameEntry({ game }: { game: UnreadableSavedGame }) {
  return (
    <article className={CARD_SURFACE_CLASSES}>
      <h2 className="font-medium">
        <Link to={scoreboardPath(game.id)} className={LINK_CLASSES}>
          Game {game.id}
        </Link>
      </h2>
      <p className="mt-1 text-sm text-danger">{SAVED_GAME_UNREADABLE_MESSAGE}</p>
    </article>
  );
}

interface SavedGameEntryProps {
  game: ReadableSavedGame;
  open: boolean;
  onToggle: () => void;
}

export function SavedGameEntry({ game, open, onToggle }: SavedGameEntryProps) {
  return (
    <article className={CARD_SURFACE_CLASSES}>
      <h2 className={CARD_HEADING_CLASSES}>
        <button type="button" id={nameButtonId(game.id)} aria-expanded={open} aria-controls={optionsId(game.id)} onClick={onToggle} className={NAME_BUTTON_CLASSES}>
          {game.name}
        </button>
      </h2>
      <p className="mt-1 text-sm text-text-muted">
        <span>{createdDateLabel(game.createdAt)}</span> · <span>{playerCountLabel(game.players)}</span> · <span>{roundCountLabel(game.roundsScored)}</span> ·{" "}
        <span>{savedGameStateLabel(game)}</span>
      </p>
      <SavedGameOptions game={game} open={open} />
    </article>
  );
}
