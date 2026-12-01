import { useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { canConfirmRoster, toggleRosterPlayer, type SessionRoster } from "../gameSetup/sessionRoster";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { ROUTE_PATHS } from "../routes/routePaths";
import { loadPlayers } from "./loadPlayers";
import SelectablePlayerList from "./SelectablePlayerList";
import SessionRosterList from "./SessionRosterList";

const LOAD_FAILED_MESSAGE = "The saved players could not be read from this browser's storage.";

export default function AddPlayersScreen() {
  const registry = usePlayerRegistry();
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [{ players, failed }] = useState(() => loadPlayers(registry));
  const [roster, setRoster] = useState<SessionRoster>([]);
  const confirmRoster = () => navigate(generatePath(ROUTE_PATHS.scoreboard, { gameId: gameId ?? "" }));

  return (
    <>
      <h1>Add Players</h1>
      <p className="text-text-muted">Tap a returning player to add them to this game.</p>
      {failed && <p role="alert" className="text-danger">{LOAD_FAILED_MESSAGE}</p>}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[320px_1fr] md:items-start">
        <SelectablePlayerList
          names={players.map((player) => player.name)}
          selectedNames={roster}
          onToggle={(name) => setRoster((current) => toggleRosterPlayer(current, name))}
        />
        <SessionRosterList names={roster} />
      </div>
      <Button disabled={!canConfirmRoster(roster)} onClick={confirmRoster}>Confirm Players</Button>
    </>
  );
}
