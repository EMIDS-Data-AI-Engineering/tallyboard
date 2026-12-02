import { createContext, useContext, useState, type ReactNode } from "react";
import type { LocalStore } from "../persistence/ports";
import { createUnconfiguredGameBackup, type GameBackup } from "./GameBackup";
import type { GameSessionStore } from "./GameSessionStore";
import { createSaveStatusBoard, type SaveStatusBoard } from "./saveStatusBoard";

export interface GameSetup {
  store: GameSessionStore;
  clock: () => Date;
  generateId: () => string;
  /** Session-scoped store remembering which round prompts the scorekeeper dismissed. */
  promptDismissals: LocalStore;
  /** The latest save status per game. */
  saveStatus: SaveStatusBoard;
  /** The backup copy: Retry and restore. */
  backup: GameBackup;
}

const GameSetupContext = createContext<GameSetup | null>(null);

interface GameSetupProviderProps extends Omit<GameSetup, "saveStatus" | "backup">, Partial<Pick<GameSetup, "saveStatus" | "backup">> {
  children: ReactNode;
}

export function GameSetupProvider({ children, saveStatus, backup, ...setup }: GameSetupProviderProps) {
  const [freshBoard] = useState(createSaveStatusBoard);
  const value = { ...setup, saveStatus: saveStatus ?? freshBoard, backup: backup ?? createUnconfiguredGameBackup(saveStatus ?? freshBoard) };
  return <GameSetupContext.Provider value={value}>{children}</GameSetupContext.Provider>;
}

export function useGameSetup(): GameSetup {
  const setup = useContext(GameSetupContext);
  if (setup === null) {
    throw new Error("useGameSetup requires a GameSetupProvider; no game setup is configured.");
  }
  return setup;
}
