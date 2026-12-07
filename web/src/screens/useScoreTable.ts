import { useRef, useState } from "react";
import { applyCellEntry } from "../games/applyCellEntry";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import type { ScoreChange } from "../games/ScoreChange";
import { NOT_SAVED_MESSAGE } from "./GameNotices";
import { focusById, scoreCellId } from "./scoreCellId";

type CellMap = Record<string, string>;

/** Cell drafts, per-cell errors and saving for the score table. */
export function useScoreTable(session: GameSession, onSaved: (session: GameSession, change: ScoreChange) => void) {
  const { store, clock } = useGameSetup();
  const [drafts, setDrafts] = useState<CellMap>({});
  const [errors, setErrors] = useState<CellMap>({});
  // Enter saves and moves focus, which blurs the old cell before React re-renders; read the latest session here.
  const latest = useRef(session);
  latest.current = session;

  const without = (map: CellMap, id: string): CellMap => Object.fromEntries(Object.entries(map).filter(([key]) => key !== id));
  const withValue = (map: CellMap, id: string, value: string): CellMap => ({ ...map, [id]: value });

  function commit(player: string, round: number, text: string): boolean {
    const id = scoreCellId(player, round);
    try {
      const result = applyCellEntry(latest.current, { player, round, text }, clock());
      if (result.kind === "invalid") {
        setDrafts((current) => withValue(current, id, text));
        setErrors((current) => withValue(current, id, result.message));
        return false;
      }
      if (result.kind !== "unchanged") store.save(result.session);
      setDrafts((current) => without(current, id));
      setErrors((current) => without(current, id));
      if (result.kind === "unchanged") return true;
      latest.current = result.session;
      onSaved(result.session, result.change);
      return true;
    } catch {
      setDrafts((current) => withValue(current, id, text));
      setErrors((current) => withValue(current, id, NOT_SAVED_MESSAGE));
      return false;
    }
  }

  const draftFor = (player: string, round: number): string | undefined => drafts[scoreCellId(player, round)];
  const errorFor = (player: string, round: number): string | undefined => errors[scoreCellId(player, round)];
  const edit = (player: string, round: number, text: string) => setDrafts((current) => withValue(current, scoreCellId(player, round), text));

  function enter(player: string, round: number, text: string) {
    if (!commit(player, round, text)) return;
    const next = session.roster[session.roster.indexOf(player) + 1];
    if (next !== undefined) focusById(scoreCellId(next, round));
  }

  return { commit, enter, edit, draftFor, errorFor };
}
