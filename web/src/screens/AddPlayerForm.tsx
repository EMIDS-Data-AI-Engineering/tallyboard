import { useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { PersistenceError } from "../persistence/persistenceError";
import { InvalidPlayerNameError } from "../playerRegistry/playerName";
import type { PlayerRegistry, Registration } from "../playerRegistry/PlayerRegistry";
import RegistryNotice from "./RegistryNotice";

interface AddPlayerFormProps {
  registry: PlayerRegistry;
  onRegistered: () => void;
}

interface Notice {
  title: string;
  message: string;
}

const HEADING_ID = "add-player-heading";
const LABEL_ID = "add-player-label";
const HINT_ID = "add-player-hint";
const ERROR_ID = "add-player-error";
const SAVE_FAILED_MESSAGE = "The player could not be saved. Check that browser storage is available and try again.";
const READ_FAILED_MESSAGE = "The saved player list could not be read from this browser's storage.";

function describeFailure(failure: unknown): string {
  if (failure instanceof InvalidPlayerNameError) {
    return failure.message;
  }
  if (failure instanceof PersistenceError) {
    return failure.kind === "local-read-failed" ? READ_FAILED_MESSAGE : SAVE_FAILED_MESSAGE;
  }
  throw failure;
}

function describeRegistration({ player, created }: Registration): Notice {
  return created
    ? { title: "Player added!", message: `${player.name} has been saved to the registry.` }
    : { title: "Already saved", message: `${player.name} is already in the registry.` };
}

export default function AddPlayerForm({ registry, onRegistered }: AddPlayerFormProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    try {
      setNotice(describeRegistration(registry.registerPlayer(value)));
      setValue("");
      onRegistered();
    } catch (failure) {
      setError(describeFailure(failure));
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
      <h2 id={HEADING_ID} className="text-lg font-semibold">Add new player</h2>
      <Input
        id="add-player-name"
        labelId={LABEL_ID}
        label={<>Player name <span aria-hidden="true" className="text-danger">*</span></>}
        value={value}
        placeholder="e.g. Sofia"
        required
        aria-labelledby={`${HEADING_ID} ${LABEL_ID}`}
        aria-describedby={error === null ? HINT_ID : `${HINT_ID} ${ERROR_ID}`}
        aria-invalid={error !== null}
        onValueChange={setValue}
      />
      <span id={HINT_ID} className="text-sm text-text-muted">
        Full name as it will appear on the scoreboard.
      </span>
      {error !== null && (
        <p id={ERROR_ID} role="alert" className="text-danger">
          {error}
        </p>
      )}
      <div role="status">{notice && <RegistryNotice {...notice} />}</div>
      <Button type="submit" className="self-start">
        Add player
      </Button>
    </form>
  );
}
