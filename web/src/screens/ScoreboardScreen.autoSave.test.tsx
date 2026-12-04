// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";
import { visibleNoticeBox, visibleStatus } from "../../tests/support/visibleStatus";

afterEach(cleanup);

describe("Scoreboard auto-save status", () => {
  it("shows Saved with the save time in a role=status line directly under the heading after returning from Score Entry", async () => {
    await openWithAutoSave(scoreboardUrl, { seed: [sessionWith()] });

    typeScore("Sofia", 1, "10");

    const status = visibleNoticeBox(/Saved Sofia's Round 1 score/);
    expect(status.textContent).toMatch(/Saved\s+09:07/);
    const heading = screen.getByRole("heading", { level: 1, name: "Scoreboard" });
    expect(heading.compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("does not show another game's sync warning", async () => {
    await openWithAutoSave(scoreboardUrl, {
      seed: [sessionWith()],
      prepareBoard: (board) => board.record("other-game", { kind: "sync-failed", savedAt: new Date(), reason: "unreachable" }),
    });

    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("leaves focus where it was when the status line appears", async () => {
    await openWithAutoSave(scoreboardUrl, {
      seed: [sessionWith()],
      prepareBoard: (board) => board.record("game-1", { kind: "saved", at: new Date() }),
    });

    expect(visibleStatus().contains(document.activeElement)).toBe(false);
  });
});
