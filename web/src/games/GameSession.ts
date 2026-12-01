export interface GameSession {
  id: string;
  name: string;
  createdAt: string;
  roster: readonly string[];
}

interface NewGameSession {
  id: string;
  name: string;
  clock: () => Date;
}

export class InvalidGameSessionError extends Error {
  constructor(problem: string) {
    super(`Stored game session is invalid: ${problem}.`);
    this.name = "InvalidGameSessionError";
  }
}

export function createGameSession({ id, name, clock }: NewGameSession): GameSession {
  return { id, name, createdAt: clock().toISOString(), roster: [] };
}

export function withRoster(session: GameSession, roster: readonly string[]): GameSession {
  return { ...session, roster: [...roster] };
}

function requireText(record: Record<string, unknown>, field: string): string {
  const value = record[field];
  if (typeof value !== "string") {
    throw new InvalidGameSessionError(`${field} must be text`);
  }
  return value;
}

function readRoster(record: Record<string, unknown>): readonly string[] {
  const roster = record.roster ?? [];
  if (!Array.isArray(roster) || !roster.every((name) => typeof name === "string")) {
    throw new InvalidGameSessionError("roster must be a list of names");
  }
  return roster;
}

/** Reads a stored record; a record written before rosters existed has an empty roster. */
export function parseGameSession(stored: unknown): GameSession {
  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) {
    throw new InvalidGameSessionError("expected an object");
  }
  const record = stored as Record<string, unknown>;
  return {
    id: requireText(record, "id"),
    name: requireText(record, "name"),
    createdAt: requireText(record, "createdAt"),
    roster: readRoster(record),
  };
}
