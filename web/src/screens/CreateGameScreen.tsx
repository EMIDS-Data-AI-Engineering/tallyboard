import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Stack } from "../components";
import PageHeader from "../layout/PageHeader";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { createGameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { resolveGameName } from "../games/resolveGameName";
import type { GameSession } from "../games/GameSession";
import { SAVED_GAME_LIMIT } from "../savedGames/savedGameLimit";
import { saveNewGame } from "../savedGames/saveNewGame";
import type { SavedGameRow } from "../savedGames/SavedGameCatalog";
import { useSavedGameRetention } from "../savedGames/SavedGameRetentionContext";
import OldestGameOverwritePanel from "./OldestGameOverwritePanel";
import { useOldestGameOverwrite } from "./useOldestGameOverwrite";
import { addPlayersPath, ROUTE_PATHS } from "../routes/routePaths";

const SAVE_FAILED_MESSAGE = "The game could not be saved. Please try again.";
const REMOVAL_FAILED_MESSAGE = `The new game was saved, but the oldest saved game could not be removed, so more than ${SAVED_GAME_LIMIT} games are stored.`;

export default function CreateGameScreen() {
  const navigate = useNavigate();
  const { store, clock, generateId } = useGameSetup();
  const [rawName, setRawName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [savedWithLeftover, setSavedWithLeftover] = useState<GameSession | null>(null);

  const retention = useSavedGameRetention();
  const overwrite = useOldestGameOverwrite();
  const continueButton = useRef<HTMLButtonElement>(null);
  useEffect(() => continueButton.current?.focus(), [savedWithLeftover]);

  function save(session: GameSession, oldest: SavedGameRow | null) {
    let removalError: unknown;
    try {
      ({ removalError } = saveNewGame({ session, overwrite: oldest, store, retention }));
    } catch {
      setProblem(SAVE_FAILED_MESSAGE);
      overwrite.createButton.current?.focus();
      return;
    }
    if (removalError === null) navigate(addPlayersPath(session.id));
    else reportFailedRemoval(session);
  }

  function reportFailedRemoval(session: GameSession) {
    setProblem(REMOVAL_FAILED_MESSAGE);
    setSavedWithLeftover(session);
  }

  function findOldestToOverwrite(): SavedGameRow | null | undefined {
    try {
      return retention.findGameToOverwrite();
    } catch {
      setProblem(SAVE_FAILED_MESSAGE);
      return undefined;
    }
  }

  function createGame() {
    const resolution = resolveGameName(rawName, clock());
    if (!resolution.ok) {
      setProblem(resolution.reason);
      return;
    }
    const session = createGameSession({ id: generateId(), name: resolution.name, clock });
    const oldest = findOldestToOverwrite();
    if (oldest === undefined) return;
    if (oldest === null) save(session, null);
    else overwrite.open({ session, oldest });
  }

  function proceedWithOverwrite() {
    const confirmed = overwrite.proceed();
    if (confirmed !== null) save(confirmed.session, confirmed.oldest);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem(null);
    createGame();
  }

  return (
    <>
      <PageHeader title="Create New Game" />
      <form onSubmit={handleSubmit} className={`max-w-md ${CARD_SURFACE_CLASSES}`}>
        <Stack gap="fields">
        <Input
          label="Session name"
          value={rawName}
          onValueChange={setRawName}
          autoFocus
          placeholder="Leave blank to use the date and time"
        />
        {problem && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {problem}
          </p>
        )}
        {overwrite.pending && (
          <OldestGameOverwritePanel game={overwrite.pending.oldest} onProceed={proceedWithOverwrite} onCancel={overwrite.cancel} />
        )}
        {savedWithLeftover && (
          <Button ref={continueButton} type="button" onClick={() => navigate(addPlayersPath(savedWithLeftover.id))}>
            Continue to add players
          </Button>
        )}
        <div className="flex flex-wrap gap-3">
          {!savedWithLeftover && <Button ref={overwrite.createButton} type="submit">Create &amp; add players</Button>}
          <Button type="button" variant="secondary" onClick={() => navigate(ROUTE_PATHS.home)}>
            Cancel
          </Button>
        </div>
        </Stack>
      </form>
    </>
  );
}
