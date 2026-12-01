import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Stack } from "../components/Stack";
import PageHeader from "../layout/PageHeader";
import { addRosterPlayer, canConfirmRoster, toggleRosterPlayer, type SessionRoster } from "../gameSetup/sessionRoster";
import { useGameSetup } from "../games/GameSetupContext";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { scoreboardPath } from "../routes/routePaths";
import { confirmSessionRoster } from "./confirmSessionRoster";
import { isStorageFailure } from "./isStorageFailure";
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
      if (!isStorageFailure(failure)) {
        throw failure;
      }
      setSaveFailed(true);
      return;
    }
    navigate(scoreboardPath(gameId ?? ""));
  }

  return (
    <>
      <PageHeader title="Add Players" intro="Tap a returning player to add them instantly, or type a new name below." />
      <Stack gap="cards">
        {failed && <LoadFailedAlert />}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[320px_1fr] md:items-start">
          <Stack gap="cards">
            <SelectablePlayerList
              names={registeredNames}
              selectedNames={roster}
              onToggle={(name) => setRoster((current) => toggleRosterPlayer(current, name))}
            />
            <NewPlayerCard
              registeredNames={registeredNames}
              onAdd={(name) => setRoster((current) => addRosterPlayer(current, name))}
            />
          </Stack>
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
        <Button className="self-start" disabled={!canConfirmRoster(roster)} onClick={confirmRoster}>Confirm Players</Button>
      </Stack>
    </>
  );
}
