interface RegisteredPlayerListProps {
  names: readonly string[];
}

const SCROLL_REGION_CLASSES =
  "max-h-80 overflow-y-auto rounded-md border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export default function RegisteredPlayerList({ names }: RegisteredPlayerListProps) {
  return (
    <div role="region" aria-label="Registered players" tabIndex={0} className={SCROLL_REGION_CLASSES}>
      {names.length === 0 ? (
        <p className="p-4 text-text-muted">No players found.</p>
      ) : (
        <ul>
          {names.map((name) => (
            <li key={name} className="border-b border-border px-4 py-3 text-text last:border-b-0">
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
