// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { ENDED_AT, gameSummaryUrl, JANE_LEADS, openGameSummary, TIED_AT_FOUR } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

async function expectNoViolations(container: HTMLElement) {
  expect((await axe(container)).violations).toEqual([]);
}

describe("Game Summary accessibility across states", () => {
  it("AC4 has no violations for a game with a single winner", async () => {
    const { container } = await openGameSummary({ scores: JANE_LEADS });
    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations for a tie", async () => {
    const { container } = await openGameSummary({ scores: TIED_AT_FOUR });
    expect(screen.getAllByText("Winner")).toHaveLength(2);
    await expectNoViolations(container);
  });

  it("AC4 has no violations when no score was entered", async () => {
    const { container } = await openGameSummary();
    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations for a game that has not ended", async () => {
    const { container } = await openGameAt(gameSummaryUrl);
    expect(screen.getByText("This game has not ended yet.")).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations with the sync warning showing", async () => {
    const { container } = await openWithAutoSave(gameSummaryUrl, {
      seed: [sessionWith(JANE_LEADS, ENDED_AT)],
      prepareBoard: (board) => board.record("game-1", { kind: "sync-failed", reason: "unreachable" }),
    });
    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations on the Scoreboard with the End Game confirmation open", async () => {
    const { container } = await openGameAt(scoreboardUrl, { scores: JANE_LEADS });
    fireEvent.click(screen.getByRole("button", { name: "End Game" }));
    expect(screen.getByText("End this game?")).toBeTruthy();
    await expectNoViolations(container);
  });
});
