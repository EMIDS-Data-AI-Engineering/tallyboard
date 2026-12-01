import { useState } from "react";
import { playerInitials } from "./playerInitials";
import RenamePlayerForm from "./RenamePlayerForm";

interface ConfirmedRosterGridProps {
  names: readonly string[];
  /** Returns an error message, or null when the rename was accepted. */
  onRename: (from: string, rawTo: string) => string | null;
}

interface ChipProps {
  name: string;
  onEdit: () => void;
}

function PlayerChip({ name, onEdit }: ChipProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-primary font-bold text-primary-contrast"
      >
        {playerInitials(name)}
      </div>
      <div className="w-full truncate font-semibold">{name}</div>
      <button
        type="button"
        aria-label={`Edit name for ${name}`}
        className="min-h-11 rounded-md border border-border px-3 text-secondary"
        onClick={onEdit}
      >
        Edit
      </button>
    </>
  );
}

export default function ConfirmedRosterGrid({ names, onRename }: ConfirmedRosterGridProps) {
  const [editing, setEditing] = useState<string | null>(null);

  function rename(from: string, rawTo: string): string | null {
    const error = onRename(from, rawTo);
    if (error === null) {
      setEditing(null);
    }
    return error;
  }

  return (
    <section aria-label="Confirmed players" className="rounded-lg border border-border bg-surface p-6">
      <h2 className="font-heading text-lg font-bold">Confirmed players</h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-4">
        {names.map((name) => (
          <li key={name} className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 text-center">
            {editing === name ? (
              <RenamePlayerForm playerName={name} onRename={(raw) => rename(name, raw)} onCancel={() => setEditing(null)} />
            ) : (
              <PlayerChip name={name} onEdit={() => setEditing(name)} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
