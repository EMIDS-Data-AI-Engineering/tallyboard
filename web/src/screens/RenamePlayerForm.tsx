import { useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

interface RenamePlayerFormProps {
  playerName: string;
  /** Returns an error message to show, or null when the rename was accepted. */
  onRename: (rawName: string) => string | null;
  onCancel: () => void;
}

export default function RenamePlayerForm({ playerName, onRename, onCancel }: RenamePlayerFormProps) {
  const [value, setValue] = useState(playerName);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(onRename(value));
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 text-left">
      <Input label="Corrected name" value={value} onValueChange={setValue} aria-label={`New name for ${playerName}`} />
      {error !== null && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
