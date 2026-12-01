interface SessionRosterListProps {
  names: readonly string[];
}

function countLabel(count: number): string {
  return `${count} ${count === 1 ? "player" : "players"}`;
}

export default function SessionRosterList({ names }: SessionRosterListProps) {
  return (
    <section aria-label="Session roster" className="rounded-lg border border-border bg-surface p-6">
      <h2 className="font-heading text-lg font-bold">Session Roster</h2>
      <p className="text-text-muted">{countLabel(names.length)}</p>
      {names.length === 0 ? (
        <p className="text-text-muted">No players selected yet.</p>
      ) : (
        <ul>
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
