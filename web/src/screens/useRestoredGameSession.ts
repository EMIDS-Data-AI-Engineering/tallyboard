import { useEffect, useState } from "react";
import type { GameBackup } from "../games/GameBackup";
import type { GameSession } from "../games/GameSession";
import type { GameSessionStore } from "../games/GameSessionStore";
import { loadGameSession, type GameSessionLoad } from "./loadGameSession";

export type RestoredGameLoad = GameSessionLoad | { status: "restored"; session: GameSession } | { status: "restore-unavailable" };

/** Loads the local game; when it is missing or unreadable, falls back to the backup copy by id. */
export function useRestoredGameSession(store: GameSessionStore, backup: GameBackup, gameId: string): RestoredGameLoad {
  const [load, setLoad] = useState<RestoredGameLoad>(() => loadGameSession(store, gameId));
  useEffect(() => {
    if (load.status !== "missing" && load.status !== "unreadable") return;
    let cancelled = false;
    void backup.restore(gameId).then((restore) => {
      if (!cancelled) setLoad(afterRestore(load.status, restore));
    });
    return () => {
      cancelled = true;
    };
  }, [backup, gameId]);
  return load;
}

function afterRestore(localStatus: "missing" | "unreadable", restore: Awaited<ReturnType<GameBackup["restore"]>>): RestoredGameLoad {
  if (restore.status === "restored") return { status: "restored", session: restore.session };
  return localStatus === "unreadable" ? { status: "restore-unavailable" } : { status: "missing" };
}
