export interface GameSession {
  id: string;
  name: string;
  createdAt: string;
}

interface NewGameSession {
  id: string;
  name: string;
  clock: () => Date;
}

export function createGameSession({ id, name, clock }: NewGameSession): GameSession {
  return { id, name, createdAt: clock().toISOString() };
}
