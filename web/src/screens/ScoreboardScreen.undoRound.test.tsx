// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { typeIntoTarget, openGameAt, queryUndoButton, scoreCellTarget, undoButton, type SeedScore } from "../../tests/support/scoreEntryScreen";
import { announcerFor, visibleNoticeBox } from "../../tests/support/visibleStatus";

afterEach(cleanup);

const ONLY_SOFIA_SCORED: SeedScore[] = [{ player: "Sofia", round: 1, points: 3 }];
const ROUND_ONE_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];

const allScoredPrompt = () => screen.queryByText(/Every player has a Round 1 score/);
const startRoundPrompt = () => screen.getByRole("status", { name: "Start Round 2" });
const roundHeading = (round: number) => screen.getByRole("heading", { level: 2, name: `Round ${round}` });

async function scoreJaneLast() {
  const opened = await openGameAt(scoreCellTarget("Jane Doe"), { scores: ONLY_SOFIA_SCORED });
  typeIntoTarget(5);
  return opened;
}

describe("undo notice beside the all-scored prompt", () => {
  it("AC1 when the all-scored prompt and the undo notice both show, the prompt has focus and the notice is a polite live region", async () => {
    await scoreJaneLast();

    expect(allScoredPrompt()).toBeTruthy();
    expect(document.activeElement).toBe(startRoundPrompt());
    const notice = visibleNoticeBox(/Saved Jane Doe's Round 1 score/);
    expect(notice).not.toBe(startRoundPrompt());
    expect(announcerFor(/Saved Jane Doe's Round 1 score/).getAttribute("aria-live")).toBe("polite");
    expect(undoButton()).toBeTruthy();
  });

  it("AC1 the undo notice closes when Next Round is pressed", async () => {
    await scoreJaneLast();
    expect(undoButton()).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Next Round" }));

    expect(roundHeading(2)).toBeTruthy();
    expect(queryUndoButton()).toBeNull();
  });

  it("AC1 the undo notice closes when Start Round is pressed", async () => {
    await scoreJaneLast();
    expect(undoButton()).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Start Round 2" }));

    expect(roundHeading(2)).toBeTruthy();
    expect(queryUndoButton()).toBeNull();
  });

  it("AC2 undoing the last score of a round hides the all-scored prompt", async () => {
    await scoreJaneLast();

    fireEvent.click(undoButton());

    expect(allScoredPrompt()).toBeNull();
    expect(screen.getByText("1 of 2 players scored")).toBeTruthy();
  });

  it("AC2 undoing a first entry in an advanced round leaves session.round unchanged", async () => {
    const { sessionStore } = await openGameAt(scoreCellTarget("Sofia"), { scores: ROUND_ONE_FULLY_SCORED, round: 2 });
    typeIntoTarget(6);

    fireEvent.click(undoButton());

    expect(sessionStore.find("game-1").round).toBe(2);
    expect(sessionStore.find("game-1").scores).toEqual(ROUND_ONE_FULLY_SCORED);
    expect(roundHeading(2)).toBeTruthy();
  });
});
