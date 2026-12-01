export interface ScoreEntry {
  readonly player: string;
  readonly round: number;
  readonly points: number;
}

export interface GameSession {
  id: string;
  name: string;
  createdAt: string;
  roster: readonly string[];
  scores: readonly ScoreEntry[];
  /** ISO time the game was ended; null while the game is active. */
  completedAt: string | null;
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
  return { id, name, createdAt: clock().toISOString(), roster: [], scores: [], completedAt: null };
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

function isScoreEntry(value: unknown): value is ScoreEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.player === "string" && typeof entry.round === "number" && typeof entry.points === "number";
}

function readScores(record: Record<string, unknown>): readonly ScoreEntry[] {
  const scores = record.scores ?? [];
  if (!Array.isArray(scores) || !scores.every(isScoreEntry)) {
    throw new InvalidGameSessionError("scores must be a list of entries with a player name, round and points");
  }
  return scores;
}

function readCompletedAt(record: Record<string, unknown>): string | null {
  const completedAt = record.completedAt ?? null;
  if (completedAt !== null && typeof completedAt !== "string") {
    throw new InvalidGameSessionError("completedAt must be text");
  }
  return completedAt;
}

/** Reads a stored record; a record written before rosters, scores or completion existed gets empty defaults. */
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
    scores: readScores(record),
    completedAt: readCompletedAt(record),
  };
}
