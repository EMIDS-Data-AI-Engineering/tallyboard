import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Stack } from "../components";
import PageHeader from "../layout/PageHeader";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { createGameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { resolveGameName } from "../games/resolveGameName";
import { addPlayersPath, ROUTE_PATHS } from "../routes/routePaths";

const SAVE_FAILED_MESSAGE = "The game could not be saved. Please try again.";

export default function CreateGameScreen() {
  const navigate = useNavigate();
  const { store, clock, generateId } = useGameSetup();
  const [rawName, setRawName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  function createGame() {
    const resolution = resolveGameName(rawName, clock());
    if (!resolution.ok) {
      setProblem(resolution.reason);
      return;
    }
    const session = createGameSession({ id: generateId(), name: resolution.name, clock });
    try {
      store.save(session);
    } catch {
      setProblem(SAVE_FAILED_MESSAGE);
      return;
    }
    navigate(addPlayersPath(session.id));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Create &amp; add players</Button>
          <Button type="button" variant="secondary" onClick={() => navigate(ROUTE_PATHS.home)}>
            Cancel
          </Button>
        </div>
        </Stack>
      </form>
    </>
  );
}
