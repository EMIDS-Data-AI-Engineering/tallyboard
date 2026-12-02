import { useSyncExternalStore } from "react";
import type { SaveStatus } from "../games/saveStatus";
import type { SaveStatusBoard } from "../games/saveStatusBoard";

export function useSaveStatus(board: SaveStatusBoard, gameId: string): SaveStatus | undefined {
  return useSyncExternalStore(board.subscribe, () => board.get(gameId));
}
