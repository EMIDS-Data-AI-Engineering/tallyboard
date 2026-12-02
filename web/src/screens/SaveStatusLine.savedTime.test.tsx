// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { SAVE_TIME } from "../../tests/support/failingStores";
import { scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const openWithStatus = (status: Record<string, unknown>) =>
  openWithAutoSave(scoreboardUrl, { seed: [sessionWith()], prepareBoard: (board) => board.record("game-1", status) });

describe("SaveStatusLine saved time on a sync failure", () => {
  it("shows the last saved time next to the sync warning", async () => {
    await openWithStatus({ kind: "sync-failed", savedAt: SAVE_TIME, reason: "unreachable" });

    expect(screen.getByRole("alert").textContent).toMatch(/Saved\s+09:07/);
  });

  it("shows no saved time when it is unknown", async () => {
    await openWithStatus({ kind: "sync-failed", reason: "unreachable" });

    expect(screen.getByRole("alert").textContent).not.toMatch(/Saved\s+\d/);
  });
});
