import { FOCUS_RING_CLASSES } from "../components/focusRing";

interface SessionRosterListProps {
  names: readonly string[];
  onRemove: (name: string) => void;
}

function countLabel(count: number): string {
  return `${count} ${count === 1 ? "player" : "players"}`;
}

export default function SessionRosterList({ names, onRemove }: SessionRosterListProps) {
  return (
    <section aria-label="Session roster" className="rounded-lg border border-border bg-surface p-6">
      <h2 className="font-heading text-lg font-bold">Session Roster</h2>
      <p className="text-text-muted">{countLabel(names.length)}</p>
      {names.length === 0 ? (
        <p className="text-text-muted">No players selected yet.</p>
      ) : (
        <ul>
          {names.map((name) => (
            <li key={name} className="flex items-center justify-between gap-2">
              {name}
              <button
                type="button"
                aria-label={`Remove ${name} from roster`}
                className={`min-h-11 min-w-11 rounded-md text-danger ${FOCUS_RING_CLASSES}`}
                onClick={() => onRemove(name)}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" className="mx-auto">
                  <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
