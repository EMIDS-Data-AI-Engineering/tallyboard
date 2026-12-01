import { FOCUS_RING_CLASSES } from "../components/focusRing";

interface SelectablePlayerListProps {
  names: readonly string[];
  selectedNames: readonly string[];
  onToggle: (name: string) => void;
}

const CHECK_MARK = "✓";
const ROW_CLASSES = `flex w-full items-center justify-between gap-4 rounded-md border-2 px-4 py-3 text-left ${FOCUS_RING_CLASSES}`;
const SELECTED_CLASSES = "border-primary bg-accent-lilac font-semibold text-text";
const UNSELECTED_CLASSES = "border-border bg-surface text-text";

export default function SelectablePlayerList({ names, selectedNames, onToggle }: SelectablePlayerListProps) {
  return (
    <section aria-label="Registered players" className="rounded-lg border border-border bg-surface p-6">
      <h2 className="font-heading text-base font-bold text-text">
        Returning Players <span className="text-text-muted">({names.length})</span>
      </h2>
      <p className="mb-4 text-sm text-text-muted">From previous sessions</p>
      {names.length === 0 ? (
        <p className="text-text-muted">No players are stored yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {names.map((name) => {
            const selected = selectedNames.includes(name);
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggle(name)}
                  className={`${ROW_CLASSES} ${selected ? SELECTED_CLASSES : UNSELECTED_CLASSES}`}
                >
                  <span>{name}</span>
                  {selected && <span aria-hidden="true" className="text-primary">{CHECK_MARK}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
