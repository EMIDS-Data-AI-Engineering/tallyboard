import type { GameSession } from "./GameSession";

export function isGameActive(session: GameSession): boolean {
  return session.completedAt === null;
}

export function completeGame(session: GameSession, clock: () => Date): GameSession {
  if (!isGameActive(session)) {
    throw new Error(`Game "${session.name}" has already ended.`);
  }
  return { ...session, completedAt: clock().toISOString() };
}
