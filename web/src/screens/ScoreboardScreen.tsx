import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import {
  canConfirmRoster,
  DuplicatePlayerNameError,
  renameRosterPlayer,
  type SessionRoster,
} from "../gameSetup/sessionRoster";
import { withRoster, type GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { PersistenceError } from "../persistence/persistenceError";
import { InvalidPlayerNameError } from "../playerRegistry/playerName";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { scoreEntryPath } from "../routes/routePaths";
import ConfirmedRosterGrid from "./ConfirmedRosterGrid";

const SAVE_FAILED_MESSAGE = "The name could not be saved. Check that browser storage is available and try again.";

function describeFailure(failure: unknown): string {
  if (failure instanceof InvalidPlayerNameError || failure instanceof DuplicatePlayerNameError) {
    return failure.message;
  }
  if (failure instanceof PersistenceError) {
    return SAVE_FAILED_MESSAGE;
  }
  throw failure;
}

function ConfirmedRoster({ initial }: { initial: GameSession }) {
  const { store } = useGameSetup();
  const registry = usePlayerRegistry();
  const navigate = useNavigate();
  const [session, setSession] = useState(initial);

  function rename(from: string, rawTo: string): string | null {
    try {
      const roster: SessionRoster = renameRosterPlayer(session.roster, from, rawTo);
      const updated = withRoster(session, roster);
      store.save(updated);
      registry.registerPlayer(roster[session.roster.indexOf(from)]);
      setSession(updated);
      return null;
    } catch (failure) {
      return describeFailure(failure);
    }
  }

  return (
    <>
      <p className="text-text-muted">Check your name is on the list before the first round.</p>
      <ConfirmedRosterGrid names={session.roster} onRename={rename} />
      <Button disabled={!canConfirmRoster(session.roster)} onClick={() => navigate(scoreEntryPath(session.id))}>
        Begin Game
      </Button>
    </>
  );
}

export default function ScoreboardScreen() {
  const { gameId = "" } = useParams();
  const { store } = useGameSetup();
  const [session] = useState(() => store.find(gameId));

  return (
    <>
      <h1>Scoreboard</h1>
      {session === null ? <p role="status">Game not found.</p> : <ConfirmedRoster initial={session} />}
    </>
  );
}
