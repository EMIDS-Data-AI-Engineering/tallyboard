import { ButtonLink } from "../components/ButtonLink";
import { savedGameHistoryPath } from "../routes/savedGameHistoryPath";
import { scoreboardPath } from "../routes/routePaths";
import type { ReadableSavedGame } from "../savedGames/SavedGameCatalog";
import { RESUME_LABEL, VIEW_HISTORY_LABEL } from "./GameNotices";

export const optionsId = (gameId: string): string => `saved-game-options-${gameId}`;
export const nameButtonId = (gameId: string): string => `saved-game-name-${gameId}`;

interface SavedGameOptionsProps {
  game: ReadableSavedGame;
  open: boolean;
}

/** Always rendered so the name button's aria-controls has a target; hidden until opened. */
export function SavedGameOptions({ game, open }: SavedGameOptionsProps) {
  return (
    <div role="group" id={optionsId(game.id)} aria-labelledby={nameButtonId(game.id)} hidden={!open} className="mt-3 flex flex-wrap gap-3">
      <ButtonLink to={scoreboardPath(game.id)}>{RESUME_LABEL}</ButtonLink>
      <ButtonLink variant="secondary" to={savedGameHistoryPath(game)}>
        {VIEW_HISTORY_LABEL}
      </ButtonLink>
    </div>
  );
}
