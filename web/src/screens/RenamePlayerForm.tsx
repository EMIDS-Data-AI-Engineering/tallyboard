import { useId, useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { DuplicatePlayerNameError } from "../gameSetup/sessionRoster";
import { PersistenceError } from "../persistence/persistenceError";
import { InvalidPlayerNameError } from "../playerRegistry/playerName";

interface RenamePlayerFormProps {
  currentName: string;
  /** Receives the raw typed name; throws InvalidPlayerNameError, DuplicatePlayerNameError or PersistenceError. */
  onRename: (rawName: string) => void;
  onCancel: () => void;
}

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

export default function RenamePlayerForm({ currentName, onRename, onCancel }: RenamePlayerFormProps) {
  const errorId = useId();
  const [value, setValue] = useState(currentName);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      onRename(value);
    } catch (failure) {
      setError(describeFailure(failure));
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-lg border-2 border-primary bg-surface p-3">
      <Input
        label={`New name for ${currentName}`}
        value={value}
        autoFocus
        aria-invalid={error !== null}
        aria-describedby={error === null ? undefined : errorId}
        onValueChange={setValue}
      />
      {error !== null && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Save</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
