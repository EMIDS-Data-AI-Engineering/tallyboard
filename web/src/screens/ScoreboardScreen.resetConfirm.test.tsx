// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ENDED_AT, JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const THIRD_ROUND = 3;
const PANEL_TITLE = "Reset all scores?";
const resetButton = () => screen.getByRole("button", { name: "Reset scores" });
const queryResetButton = () => screen.queryByRole("button", { name: "Reset scores" });
const panel = () => screen.getByRole("alert", { name: PANEL_TITLE });
const queryPanel = () => screen.queryByRole("alert", { name: PANEL_TITLE });
const queryEndGamePanel = () => screen.queryByText("End this game?");

async function openConfirmation() {
  const view = await openGameAt(scoreboardUrl, { scores: JANE_LEADS, round: THIRD_ROUND });
  fireEvent.click(resetButton());
  return view;
}

describe("Scoreboard reset confirmation", () => {
  it("AC1 asks before resetting, stating the scores removed, Round 1, that players stay and that it cannot be undone", async () => {
    const { saveAttempts } = await openConfirmation();

    expect(panel().textContent).toMatch(/\b2 scores\b/);
    expect(panel().textContent).toMatch(/Round 1/);
    expect(panel().textContent).toMatch(/players? (stay|remain)|stay in the game/i);
    expect(panel().textContent).toMatch(/cannot be undone/i);
    expect(saveAttempts).toEqual([]);
  });

  it("AC1 offers Yes, reset scores and Cancel and puts focus on Cancel", async () => {
    await openConfirmation();

    expect(screen.getByRole("button", { name: "Yes, reset scores" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });

  it("AC1 shows no Reset scores for a game that has not started", async () => {
    await openGameAt(scoreboardUrl);

    expect(screen.getByRole("button", { name: "End Game" })).toBeTruthy();
    expect(queryResetButton()).toBeNull();
  });

  it("AC1 shows Reset scores for a game that is past round 1 without any score", async () => {
    await openGameAt(scoreboardUrl, { round: 2 });

    expect(resetButton()).toBeTruthy();
  });

  it("AC1 shows no Reset scores for a game that has ended", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_LEADS, completedAt: ENDED_AT });

    expect(queryResetButton()).toBeNull();
  });

  it("AC1 opening Reset closes an open End Game confirmation", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_LEADS });
    fireEvent.click(screen.getByRole("button", { name: "End Game" }));
    expect(queryEndGamePanel()).toBeTruthy();

    fireEvent.click(resetButton());

    expect(queryEndGamePanel()).toBeNull();
    expect(queryPanel()).toBeTruthy();
  });

  it("AC1 opening End Game closes an open Reset confirmation", async () => {
    await openConfirmation();

    fireEvent.click(screen.getByRole("button", { name: "End Game" }));

    expect(queryPanel()).toBeNull();
    expect(queryEndGamePanel()).toBeTruthy();
  });

  it("AC2 Cancel closes the panel, makes no save, leaves the game unchanged and returns focus to Reset scores", async () => {
    const { saveAttempts, sessionStore } = await openConfirmation();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(queryPanel()).toBeNull();
    expect(saveAttempts).toEqual([]);
    expect(sessionStore.find("game-1")).toEqual(sessionWith(JANE_LEADS, null, THIRD_ROUND));
    expect(document.activeElement).toBe(resetButton());
  });

  it("AC4 clicking elsewhere on the Scoreboard leaves the confirmation open and the game unchanged", async () => {
    const { saveAttempts } = await openConfirmation();

    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body);
    fireEvent.click(screen.getByRole("heading", { name: "Live standings" }));

    expect(queryPanel()).toBeTruthy();
    expect(saveAttempts).toEqual([]);
  });

  it("AC1 pressing Escape cancels the confirmation, stores nothing and returns focus to Reset scores", async () => {
    const { saveAttempts, sessionStore } = await openConfirmation();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape", code: "Escape" });

    expect(queryPanel()).toBeNull();
    expect(saveAttempts).toEqual([]);
    expect(sessionStore.find("game-1")).toEqual(sessionWith(JANE_LEADS, null, THIRD_ROUND));
    expect(document.activeElement).toBe(resetButton());
  });
});
