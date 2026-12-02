import { describe, expect, it } from "vitest";
import { createSaveStatusBoard } from "../games/saveStatusBoard";
import { PersistenceError } from "./persistenceError";
import { createSyncOutcomeRecorder } from "./syncOutcomeRecorder";

const SAVED_AT = new Date("2026-01-02T09:07:00");
const NEVER_ASKED = () => {
  throw new Error("the clock must not supply a save time");
};
const unreachable = new Error("offline");
const unconfigured = new PersistenceError("sync-unconfigured", "no backend");

function setup() {
  const board = createSaveStatusBoard();
  return { board, recorder: createSyncOutcomeRecorder(board, NEVER_ASKED) };
}

describe("syncOutcomeRecorder", () => {
  it("keeps a failed local write when a later background sync fails", () => {
    const { board, recorder } = setup();
    board.record("g", { kind: "local-failed" });

    recorder.failed("g", unreachable);

    expect(board.get("g")).toEqual({ kind: "local-failed" });
  });

  it("carries the saved time into a sync failure", () => {
    const { board, recorder } = setup();
    board.record("g", { kind: "saved", at: SAVED_AT });

    recorder.failed("g", unconfigured);

    expect(board.get("g")).toEqual({ kind: "sync-failed", savedAt: SAVED_AT, reason: "unconfigured" });
  });

  it("claims no save time for a game not saved in this page session", () => {
    const { board, recorder } = setup();

    recorder.failed("g", unreachable);

    expect(board.get("g")).toEqual({ kind: "sync-failed", savedAt: undefined, reason: "unreachable" });
  });

  it("clears a sync warning whose save time is unknown once the backend acknowledges", () => {
    const { board, recorder } = setup();
    recorder.failed("g", unreachable);

    recorder.succeeded("g");

    expect(board.get("g")).toBeUndefined();
  });
});
