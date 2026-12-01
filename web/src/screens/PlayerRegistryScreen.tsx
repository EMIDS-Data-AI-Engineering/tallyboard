import { useState } from "react";
import PageHeader from "../layout/PageHeader";
import { useSearchParams } from "react-router-dom";
import { Input } from "../components/Input";
import { Stack } from "../components/Stack";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { filterNames } from "../playerRegistry/registryEntries";
import AddPlayerForm from "./AddPlayerForm";
import { readFilterQuery, withFilterQuery } from "./filterQuery";
import { loadPlayers } from "./loadPlayers";
import LoadFailedAlert from "./LoadFailedAlert";
import RegisteredPlayerList from "./RegisteredPlayerList";

export default function PlayerRegistryScreen() {
  const registry = usePlayerRegistry();
  const [searchParams, setSearchParams] = useSearchParams();
  const [{ players, failed }, setLoad] = useState(() => loadPlayers(registry));
  const query = readFilterQuery(searchParams);
  const visibleNames = filterNames(players.map((player) => player.name), query);

  return (
    <>
      <PageHeader title="Player Registry" intro="Browse, search and manage all saved players." />
      <Stack gap="cards">
      {failed && <LoadFailedAlert />}
      <AddPlayerForm registry={registry} onRegistered={() => setLoad(loadPlayers(registry))} />
      <Input
        id="player-filter"
        label="Filter players"
        placeholder="Name…"
        value={query}
        onValueChange={(value) => setSearchParams(withFilterQuery(searchParams, value), { replace: true })}
      />
      <RegisteredPlayerList names={visibleNames} />
      </Stack>
    </>
  );
}
