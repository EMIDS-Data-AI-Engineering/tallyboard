import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { filterNames } from "../playerRegistry/registryEntries";
import AddPlayerForm from "./AddPlayerForm";
import { readFilterQuery, withFilterQuery } from "./filterQuery";
import RegisteredPlayerList from "./RegisteredPlayerList";

export default function PlayerRegistryScreen() {
  const registry = usePlayerRegistry();
  const [searchParams, setSearchParams] = useSearchParams();
  const [players, setPlayers] = useState(() => registry.listPlayers());
  const query = readFilterQuery(searchParams);
  const visibleNames = filterNames(players.map((player) => player.name), query);

  return (
    <>
      <h1>Player Registry</h1>
      <AddPlayerForm registry={registry} onRegistered={() => setPlayers(registry.listPlayers())} />
      <label htmlFor="player-filter">Filter players</label>
      <input
        id="player-filter"
        type="search"
        value={query}
        onChange={(event) =>
          setSearchParams(withFilterQuery(searchParams, event.target.value), { replace: true })
        }
      />
      <RegisteredPlayerList names={visibleNames} />
    </>
  );
}
