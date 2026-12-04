// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { announcerFor, visibleNoticeBox } from "../../tests/support/visibleStatus";
import {
  typeIntoTarget,
  openGameAt,
  queryUndoButton,
  scoreCellTarget,
  sessionWith,
  undoButton,
  type SeedScore,
} from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const SOFIA_TEN_JANE_FOUR: SeedScore[] = [
  { player: "Jane Doe", round: 1, points: 4 },
  { player: "Sofia", round: 1, points: 10 },
];
const ONLY_JANE_SCORED: SeedScore[] = [{ player: "Jane Doe", round: 1, points: 4 }];

const savedNotice = () => visibleNoticeBox(/Saved Sofia's Round 1 score/);
const sofiaTotalLink = (total: number) => screen.queryByRole("link", { name: new RegExp(`^Enter score for Sofia, total ${total}(, leader)?$`) });

async function overwriteSofiaWith(points: number) {
  const opened = await openGameAt(scoreCellTarget("Sofia"), { scores: SOFIA_TEN_JANE_FOUR });
  typeIntoTarget(points);
  return opened;
}

async function enterFirstScoreForSofia(points: number) {
  const opened = await openGameAt(scoreCellTarget("Sofia"), { scores: ONLY_JANE_SCORED });
  typeIntoTarget(points);
  return opened;
}

describe("Scoreboard undo after a confirmed score", () => {
  it("AC1 confirming a score on Score Entry shows an Undo action on the Scoreboard under the Round card", async () => {
    const { router } = await enterFirstScoreForSofia(12);

    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(undoButton()).toBeTruthy();
    const roundHeading = screen.getByRole("heading", { level: 2, name: "Round 1" });
    const playersHeading = screen.getByRole("heading", { level: 2, name: "Confirmed players" });
    expect(roundHeading.compareDocumentPosition(savedNotice()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(savedNotice().compareDocumentPosition(playersHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("AC1 the notice announces the saved score and new total politely and names the Undo target", async () => {
    await enterFirstScoreForSofia(12);

    expect(announcerFor(/Saved Sofia's Round 1 score/).getAttribute("aria-live")).toBe("polite");
    expect(savedNotice().textContent).toContain("Saved Sofia's Round 1 score: 12. Total 12.");
    expect(undoButton().getAttribute("aria-label") ?? undoButton().textContent).toMatch(/sofia.*round 1.*12/i);
  });

  it("AC1 an overwrite shows the Undo action too", async () => {
    await overwriteSofiaWith(25);

    expect(savedNotice().textContent).toContain("Total 25");
    expect(undoButton()).toBeTruthy();
  });

  it("AC1 the undo notice has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await enterFirstScoreForSofia(12);
    expect(undoButton()).toBeTruthy();

    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC2 undoing an overwrite restores the previous points and the total recalculates", async () => {
    const { sessionStore } = await overwriteSofiaWith(25);
    expect(sofiaTotalLink(25)).toBeTruthy();

    fireEvent.click(undoButton());

    const sofia = sessionStore.find("game-1").scores.filter((entry) => entry.player === "Sofia");
    expect(sofia).toEqual([{ player: "Sofia", round: 1, points: 10 }]);
    expect(sofiaTotalLink(10)).toBeTruthy();
    expect(announcerFor(/^Undone\./)).toBeTruthy();
    expect(queryUndoButton()).toBeNull();
  });

  it("AC2 undoing a first entry removes the score and the stored session equals the pre-confirm session", async () => {
    const { sessionStore } = await enterFirstScoreForSofia(12);

    fireEvent.click(undoButton());

    expect(sessionStore.find("game-1")).toEqual(sessionWith(ONLY_JANE_SCORED));
    expect(sofiaTotalLink(0)).toBeTruthy();
  });

  it("AC2 an undo is saved once, after the save of the confirm", async () => {
    const { saveAttempts } = await enterFirstScoreForSofia(12);

    fireEvent.click(undoButton());

    expect(saveAttempts).toHaveLength(2);
  });

  it("AC2 going back after an undo does not bring the notice back", async () => {
    const { router } = await enterFirstScoreForSofia(12);
    fireEvent.click(undoButton());

    expect(router.state.location.state ?? null).toBeNull();
  });

  it("AC2 a failed save on undo shows an alert and leaves the score as confirmed", async () => {
    const { sessionStore } = await openGameAt(scoreCellTarget("Sofia"), { scores: ONLY_JANE_SCORED, failSavesAfter: 1 });
    typeIntoTarget(12);

    fireEvent.click(undoButton());

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(sessionStore.find("game-1").scores).toContainEqual({ player: "Sofia", round: 1, points: 12 });
    expect(sofiaTotalLink(12)).toBeTruthy();
  });
});
