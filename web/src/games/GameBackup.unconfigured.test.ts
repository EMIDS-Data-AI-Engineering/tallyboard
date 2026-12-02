import { describe, expect, it } from "vitest";
import { UNCONFIGURED_GAME_BACKUP, createUnconfiguredGameBackup } from "./GameBackup";
import { createSaveStatusBoard } from "./saveStatusBoard";

describe("unconfigured game backup", () => {
  it("records sync-failed unconfigured on retry, keeping the known saved time", async () => {
    const board = createSaveStatusBoard();
    const at = new Date("2026-01-01T10:00:00Z");
    board.record("game-1", { kind: "saved", at });
    await createUnconfiguredGameBackup(board).retry("game-1");
    expect(board.get("game-1")).toEqual({ kind: "sync-failed", savedAt: at, reason: "unconfigured" });
  });

  it("does not replace a failed local write", async () => {
    const board = createSaveStatusBoard();
    board.record("game-1", { kind: "local-failed" });
    await createUnconfiguredGameBackup(board).retry("game-1");
    expect(board.get("game-1")).toEqual({ kind: "local-failed" });
  });

  it("never restores", async () => {
    const backup = createUnconfiguredGameBackup(createSaveStatusBoard());
    expect(await backup.restore("game-1")).toEqual({ status: "unavailable" });
  });

  it("the board-less backup rejects retry instead of looking like success", async () => {
    await expect(UNCONFIGURED_GAME_BACKUP.retry("game-1")).rejects.toThrow(/not configured/);
  });
});
