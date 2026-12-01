import { useEffect, useRef, type ReactNode } from "react";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import { playerInitials } from "./playerInitials";

interface ConfirmedRosterGridProps {
  names: readonly string[];
  /** Replaces the chip of the player being edited. */
  renderEditor: (name: string) => ReactNode | null;
  /** Omit to make the roster read-only (no Edit buttons). */
  onEdit?: (name: string) => void;
  /** The player whose Edit button should take keyboard focus, if any. */
  focusName?: string | null;
}

const CHIP_CLASSES =
  "flex flex-col items-center gap-2 rounded-lg border-2 border-border bg-surface px-3 py-4 text-center";
const AVATAR_CLASSES =
  "flex size-11 items-center justify-center rounded-full bg-secondary font-bold text-secondary-contrast";
const EDIT_CLASSES = `min-h-11 rounded-md border-2 border-secondary px-3 text-sm font-semibold text-secondary ${FOCUS_RING_CLASSES}`;

interface PlayerChipProps {
  name: string;
  onEdit?: (name: string) => void;
  focused: boolean;
}

function PlayerChip({ name, onEdit, focused }: PlayerChipProps) {
  const editButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focused) editButton.current?.focus();
  }, [focused]);

  return (
    <div className={CHIP_CLASSES}>
      <span aria-hidden="true" className={AVATAR_CLASSES}>
        {playerInitials(name)}
      </span>
      <span className="w-full truncate font-semibold text-text">{name}</span>
      {onEdit && (
        <button ref={editButton} type="button" aria-label={`Edit name for ${name}`} className={EDIT_CLASSES} onClick={() => onEdit(name)}>
          Edit
        </button>
      )}
    </div>
  );
}

export default function ConfirmedRosterGrid({ names, renderEditor, onEdit, focusName = null }: ConfirmedRosterGridProps) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-4">
      {names.map((name) => (
        <li key={name}>{renderEditor(name) ?? <PlayerChip name={name} onEdit={onEdit} focused={name === focusName} />}</li>
      ))}
    </ul>
  );
}
