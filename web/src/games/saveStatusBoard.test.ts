import { describe, expect, it, vi } from "vitest";

const boardModule = "./saveStatusBoard";
const now = new Date(2026, 0, 5, 9, 7);

async function newBoard() {
  const { createSaveStatusBoard } = await import(/* @vite-ignore */ boardModule);
  return createSaveStatusBoard();
}

describe("saveStatusBoard", () => {
  it("a warning for one game id is not reported for another", async () => {
    const board = await newBoard();

    board.record("a", { kind: "sync-failed", savedAt: now, reason: "unreachable" });

    expect(board.get("a")).toMatchObject({ kind: "sync-failed" });
    expect(board.get("b") ?? null).toBeNull();
  });

  it("notifies subscribers on every record until they unsubscribe", async () => {
    const board = await newBoard();
    const listener = vi.fn();
    const unsubscribe = board.subscribe(listener);

    board.record("a", { kind: "saved", at: now });
    unsubscribe();
    board.record("a", { kind: "local-failed" });

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("returns the same status object between reads so subscribers can compare snapshots", async () => {
    const board = await newBoard();
    board.record("a", { kind: "saved", at: now });

    expect(board.get("a")).toBe(board.get("a"));
  });
});
