// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ONLY_SOFIA_SCORED_IN_ROUND_TWO, ROUND_ONE_FULLY_SCORED, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const summaryLink = () => screen.queryByRole("link", { name: "View Round Summary" });

describe("Scoreboard View Round Summary link", () => {
  it("AC1 shows the link when every player has a score for the round", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    expect(summaryLink()?.getAttribute("href")).toBe("/games/game-1/rounds/1");
  });

  it("AC1 hides the link while a player is unscored", async () => {
    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED });
    expect(summaryLink()).toBeTruthy();
    cleanup();

    await openGameAt(scoreboardUrl, { scores: ONLY_SOFIA_SCORED_IN_ROUND_TWO });

    expect(summaryLink()).toBeNull();
  });

  it("AC1 hides the link on an ended game", async () => {
    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED });
    expect(summaryLink()).toBeTruthy();
    cleanup();

    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED, completedAt: "2026-01-05T10:00:00.000Z" });

    expect(summaryLink()).toBeNull();
  });

  it("AC1 opens the Round Summary for the current round", async () => {
    const { router } = await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(summaryLink()!);

    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
    expect(await screen.findByRole("region", { name: /cumulative standings/i })).toBeTruthy();
  });

  it("AC1 keeps Next Round beside the link", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    expect(summaryLink()).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next Round" })).toBeTruthy();
  });
});
