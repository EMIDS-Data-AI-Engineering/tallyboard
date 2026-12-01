import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { addRosterPlayer, canConfirmRoster, toggleRosterPlayer, type SessionRoster } from "../gameSetup/sessionRoster";
import { useGameSetup } from "../games/GameSetupContext";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { PersistenceError } from "../persistence/persistenceError";
import { scoreboardPath } from "../routes/routePaths";
import { confirmSessionRoster } from "./confirmSessionRoster";
import { loadPlayers } from "./loadPlayers";
import LoadFailedAlert from "./LoadFailedAlert";
import NewPlayerCard from "./NewPlayerCard";
import { registerRoster } from "./registerRoster";
import SelectablePlayerList from "./SelectablePlayerList";
import SessionRosterList from "./SessionRosterList";

export default function AddPlayersScreen() {
  const registry = usePlayerRegistry();
  const { gameId } = useParams();
  const navigate = useNavigate();
  const gameSetup = useGameSetup();
  const [{ players, failed }] = useState(() => loadPlayers(registry));
  const [roster, setRoster] = useState<SessionRoster>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const registeredNames = players.map((player) => player.name);

  function confirmRoster() {
    try {
      registerRoster(registry, roster);
      confirmSessionRoster(gameSetup, gameId ?? "", roster);
    } catch (failure) {
      if (!(failure instanceof PersistenceError)) {
        throw failure;
      }
      setSaveFailed(true);
      return;
    }
    navigate(scoreboardPath(gameId ?? ""));
  }

  return (
    <>
      <h1>Add Players</h1>
      <p className="text-text-muted">Tap a returning player to add them instantly, or type a new name below.</p>
      {failed && <LoadFailedAlert />}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[320px_1fr] md:items-start">
        <div className="flex flex-col gap-6">
          <SelectablePlayerList
            names={registeredNames}
            selectedNames={roster}
            onToggle={(name) => setRoster((current) => toggleRosterPlayer(current, name))}
          />
          <NewPlayerCard
            registeredNames={registeredNames}
            onAdd={(name) => setRoster((current) => addRosterPlayer(current, name))}
          />
        </div>
        <SessionRosterList
          names={roster}
          onRemove={(name) => setRoster((current) => toggleRosterPlayer(current, name))}
        />
      </div>
      {saveFailed && (
        <p role="alert" className="text-danger">
          The players could not be saved. Check that browser storage is available and try again.
        </p>
      )}
      <Button disabled={!canConfirmRoster(roster)} onClick={confirmRoster}>Confirm Players</Button>
    </>
  );
}
