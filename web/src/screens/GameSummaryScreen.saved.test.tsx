// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { endGameFromScoreboard, ENDED_AT, gameSummaryUrl, JANE_LEADS, openGameSummary } from "../../tests/support/gameSummaryScreen";
import { openGameAt } from "../../tests/support/scoreEntryScreen";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const savedConfirmation = () => screen.getAllByRole("status").find((status) => /results saved/i.test(status.textContent ?? ""));

describe("Game Summary saved confirmation", () => {
  it("AC2 confirms in a status region that the results are saved, naming the game, after End Game", async () => {
    await endGameFromScoreboard({ scores: JANE_LEADS });

    expect(savedConfirmation()?.textContent).toContain("Friday Rummy is saved on this device. You can find it under Saved Games.");
  });

  it("AC2 still shows the confirmation when the summary is opened again after a reload", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(savedConfirmation()).toBeTruthy();
  });

  it("AC2 keeps the sync-failure warning and Retry visible on the summary", async () => {
    await openWithAutoSave(gameSummaryUrl, {
      seed: [sessionWith(JANE_LEADS, ENDED_AT)],
      prepareBoard: (board) => board.record("game-1", { kind: "sync-failed", reason: "unreachable" }),
    });

    expect(screen.getByRole("alert").textContent).toMatch(/saved on this device/i);
    expect(screen.getByRole("button", { name: /retry/i })).toBeTruthy();
  });

  it("AC2 claims nothing is saved for a game that has not ended", async () => {
    await openGameAt(gameSummaryUrl, { scores: JANE_LEADS });

    expect(screen.getByText("This game has not ended yet.")).toBeTruthy();
    expect(screen.queryAllByRole("status").some((status) => /results saved/i.test(status.textContent ?? ""))).toBe(false);
  });
});
