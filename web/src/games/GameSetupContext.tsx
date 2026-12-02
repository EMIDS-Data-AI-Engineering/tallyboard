import { createContext, useContext, type ReactNode } from "react";
import type { LocalStore } from "../persistence/ports";
import type { GameSessionStore } from "./GameSessionStore";

export interface GameSetup {
  store: GameSessionStore;
  clock: () => Date;
  generateId: () => string;
  /** Session-scoped store remembering which round prompts the scorekeeper dismissed. */
  promptDismissals: LocalStore;
}

const GameSetupContext = createContext<GameSetup | null>(null);

interface GameSetupProviderProps extends GameSetup {
  children: ReactNode;
}

export function GameSetupProvider({ children, ...setup }: GameSetupProviderProps) {
  return <GameSetupContext.Provider value={setup}>{children}</GameSetupContext.Provider>;
}

export function useGameSetup(): GameSetup {
  const setup = useContext(GameSetupContext);
  if (setup === null) {
    throw new Error("useGameSetup requires a GameSetupProvider; no game setup is configured.");
  }
  return setup;
}
