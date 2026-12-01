import { useState } from "react";
import { parseInteger } from "../components/parseInteger";

export interface ScoreEntryOptions {
  existingPoints: number | null;
  /** Returns false when the score could not be saved. */
  onSave: (points: number) => boolean;
}

/** Entry state for one score: the typed text, its validation, the overwrite decision and the save outcome. */
export function useScoreEntry({ existingPoints, onSave }: ScoreEntryOptions) {
  const [raw, setRaw] = useState(existingPoints === null ? "" : String(existingPoints));
  const [invalid, setInvalid] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState<number | null>(null);

  function save(points: number) {
    setPending(null);
    setFailed(!onSave(points));
  }

  function submit() {
    const points = parseInteger(raw.trim());
    setInvalid(points === null);
    setFailed(false);
    if (points === null) return;
    if (existingPoints !== null && existingPoints !== points) setPending(points);
    else save(points);
  }

  function edit(value: string) {
    setRaw(value);
    setPending(null);
  }

  return { raw, invalid, failed, pending, edit, submit, confirmPending: () => pending !== null && save(pending), cancelPending: () => setPending(null) };
}
