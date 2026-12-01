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
  constructor(reason: string) {
    super(`Stored game session is invalid: ${reason}.`);
    this.name = "InvalidGameSessionError";
  }
}

export function createGameSession({ id, name, clock }: NewGameSession): GameSession {
  return { id, name, createdAt: clock().toISOString(), roster: [] };
}

export function withRoster(session: GameSession, roster: readonly string[]): GameSession {
  return { ...session, roster: [...roster] };
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isRoster(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isText);
}

/** Validates a stored record. A record written before rosters existed has no roster and reads as empty. */
export function parseGameSession(record: unknown): GameSession {
  if (typeof record !== "object" || record === null) {
    throw new InvalidGameSessionError("expected an object");
  }
  const { id, name, createdAt, roster = [] } = record as Record<string, unknown>;
  if (!isText(id) || !isText(name) || !isText(createdAt)) {
    throw new InvalidGameSessionError("id, name and createdAt must be text");
  }
  if (!isRoster(roster)) {
    throw new InvalidGameSessionError("roster must be a list of names");
  }
  return { id, name, createdAt, roster };
}
