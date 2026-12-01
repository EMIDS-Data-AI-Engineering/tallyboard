import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Input } from "../components/Input";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { filterNames } from "../playerRegistry/registryEntries";
import AddPlayerForm from "./AddPlayerForm";
import { readFilterQuery, withFilterQuery } from "./filterQuery";
import { loadPlayers } from "./loadPlayers";
import RegisteredPlayerList from "./RegisteredPlayerList";

const LOAD_FAILED_MESSAGE = "The saved players could not be read from this browser's storage.";

export default function PlayerRegistryScreen() {
  const registry = usePlayerRegistry();
  const [searchParams, setSearchParams] = useSearchParams();
  const [{ players, failed }, setLoad] = useState(() => loadPlayers(registry));
  const query = readFilterQuery(searchParams);
  const visibleNames = filterNames(players.map((player) => player.name), query);

  return (
    <>
      <h1>Player Registry</h1>
      <p className="text-text-muted">Browse, search and manage all saved players.</p>
      {failed && <p role="alert" className="text-danger">{LOAD_FAILED_MESSAGE}</p>}
      <AddPlayerForm registry={registry} onRegistered={() => setLoad(loadPlayers(registry))} />
      <Input
        id="player-filter"
        label="Filter players"
        placeholder="Name…"
        value={query}
        onValueChange={(value) => setSearchParams(withFilterQuery(searchParams, value), { replace: true })}
      />
      <RegisteredPlayerList names={visibleNames} />
    </>
  );
}
