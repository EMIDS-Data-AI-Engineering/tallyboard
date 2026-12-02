import { isGameActive } from "./completeGame";
import type { GameSession } from "./GameSession";

export function advanceRound(session: GameSession): GameSession {
  if (!isGameActive(session)) {
    throw new Error(`Game "${session.name}" has already ended.`);
  }
  return { ...session, round: session.round + 1 };
}
