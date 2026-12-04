// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { typeIntoTarget, openGameAt, queryUndoButton, scoreCellTarget, undoButton, type SeedScore } from "../../tests/support/scoreEntryScreen";
import { totalCell } from "../../tests/support/scoreTable";

afterEach(cleanup);

const ONLY_JANE_SCORED: SeedScore[] = [{ player: "Jane Doe", round: 1, points: 4 }];
const roundHeading = () => screen.getByRole("heading", { level: 2, name: "Live standings" });
const pressEscapeOnFocused = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape", code: "Escape" });

async function showSavedNotice() {
  await openGameAt(scoreCellTarget("Sofia"), { scores: ONLY_JANE_SCORED });
  typeIntoTarget(12);
  undoButton().focus();
}

describe("Escape on the Scoreboard undo notice", () => {
  it("AC1 Escape on the focused notice dismisses it and keeps the score", async () => {
    await showSavedNotice();

    pressEscapeOnFocused();

    expect(queryUndoButton()).toBeNull();
    expect(screen.queryByText(/Saved Sofia's Round 1 score/)).toBeNull();
    expect(totalCell("Sofia", 12)).toBeTruthy();
  });

  it("AC1 focus moves to the Live standings heading instead of falling to the page", async () => {
    await showSavedNotice();

    pressEscapeOnFocused();

    expect(document.activeElement).toBe(roundHeading());
  });

  it("AC1 Escape elsewhere on the page does not dismiss the notice", async () => {
    await showSavedNotice();
    (document.activeElement as HTMLElement).blur();

    fireEvent.keyDown(document.body, { key: "Escape", code: "Escape" });

    expect(undoButton()).toBeTruthy();
  });
});
