import { useState, type FormEvent } from "react";
import { PersistenceError } from "../persistence/persistenceError";
import { InvalidPlayerNameError } from "../playerRegistry/playerName";
import type { PlayerRegistry } from "../playerRegistry/PlayerRegistry";

interface AddPlayerFormProps {
  registry: PlayerRegistry;
  onRegistered: () => void;
}

const SAVE_FAILED_MESSAGE = "The player could not be saved. Check that browser storage is available and try again.";

function describeFailure(failure: unknown): string {
  if (failure instanceof InvalidPlayerNameError) {
    return failure.message;
  }
  if (failure instanceof PersistenceError) {
    return SAVE_FAILED_MESSAGE;
  }
  throw failure;
}

export default function AddPlayerForm({ registry, onRegistered }: AddPlayerFormProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus(null);
    try {
      const { player, created } = registry.registerPlayer(value);
      setStatus(created ? `${player.name} added.` : `${player.name} is already saved.`);
      setValue("");
      onRegistered();
    } catch (failure) {
      setError(describeFailure(failure));
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
      <label htmlFor="add-player-name" className="font-medium text-text">
        Add new player
      </label>
      <input
        id="add-player-name"
        type="text"
        value={value}
        aria-describedby="add-player-hint"
        onChange={(event) => setValue(event.target.value)}
        className="rounded-md border border-border bg-surface px-3 py-2 text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      />
      <span id="add-player-hint" className="text-sm text-text-muted">
        Names that differ only in letter case are saved once.
      </span>
      {error !== null && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {status !== null && <p role="status" className="text-text">{status}</p>}
      <button type="submit" className="self-start rounded-md bg-primary px-4 py-2 font-semibold text-primary-contrast">
        Add player
      </button>
    </form>
  );
}
